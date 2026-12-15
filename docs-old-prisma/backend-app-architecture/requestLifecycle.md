# API Request Lifecycle

This document explains how an HTTP request flows through the backend, from the moment it arrives until a response is sent back.

---

## Overview

Every request passes through these layers in order:

```
HTTP Request
     │
     ▼
  app.ts middleware (logging → security → rate limit → parsing → sanitizing)
     │
     ▼
  Router  ──►  protect  ──►  restrictTo  ──►  Validation  ──►  (Optional) ID Conversion
     │            │              │                │                      │
     │            │              │                │                      ▼
     │            │              │                │            Controller (catchAsync)
     │            │              │                │                      │
     │            │              │                │                      ▼
     │            │              │                │               Service (Prisma)
     │            │              │                │                      │
     ▼            ▼              ▼                ▼                      ▼
               Global Error Handler  ◄── any next(err) or thrown error
                          │
                          ▼
                 HTTP Response (JSON)
```

Not every route uses every step: `protect` and `restrictTo` are only on routes that need them, and a route without input has no validation.

---

## 1. App-level middleware

**File:** [`src/app.ts`](../../src/app.ts)

`app.set("trust proxy", 1)` makes `req.ip` the real client IP behind one proxy. The following then run for a request, in this order:

| #   | Middleware           | What it does                                                                              | Can fail with       |
| --- | -------------------- | ----------------------------------------------------------------------------------------- | ------------------- |
| 1   | `morgan`             | Logs the request (`dev` format in development, `combined` otherwise)                      |                     |
| 2   | `helmet`             | Sets the security headers                                                                 |                     |
| 3   | `cors`               | Allows the origins in `ALLOWED_ORIGINS`, with credentials. Answers a preflight with `204` |                     |
| 4   | `GET /health`        | Health check. Answers here, so the later steps do not run for it                          |                     |
| 5   | `originMiddleware`   | Rejects a request whose `Origin` (or `Referer`) is missing or not in `ALLOWED_ORIGINS`    | `403`               |
| 6   | Rate limiter         | `/api` paths only: 100 requests per IP per 30 minutes                                     | `429`               |
| 7   | `express.json`       | Parses the JSON body into `req.body`, up to 10kb                                          | `400`, `413`, `500` |
| 8   | `cookieParser`       | Reads the cookies into `req.cookies`                                                      |                     |
| 9   | Input sanitizing     | Removes keys starting with `$` or containing `.`, and escapes HTML in every string        |                     |
| 10  | Feature routers      | One per resource, e.g. `app.use("/api/v1/users", userRouter)`                             |                     |
| 11  | Catch-all            | Any request that no route answered                                                        | `404`               |
| 12  | `globalErrorHandler` | Turns every error into a response. Always last                                            |                     |

Sanitizing applies to `req.body` and `req.query`. It is also written for `req.params`, but the router sets `req.params` again for each matched route, so path parameters are protected by their validation schemas.

---

## 2. Router

**Files:** [`src/routes/`](../../src/routes/), e.g. [`userRoute.ts`](../../src/routes/userRoute.ts)

The router maps an HTTP method and path to a chain of middleware and a controller. The chain runs **left to right**: authentication, role check, validation, ID conversion, controller.

```ts
const router = Router();

// Every user route requires a signed-in administrator
router.use(protect, restrictTo("administrator"));

// Api # 4
// PATCH (root)/api/v1/users/:id/account-status
router.patch(
  "/:id/account-status",
  validation(userIdParamsSchema, "params"), // runs first
  validation(updateUserAccountStatusSchema, "body"), // runs second
  updateUserAccountStatus, // runs last
);

export default router;
```

- The router only wires things together, with no business logic.
- Each route has two comment lines above it: a numbered `// Api # N` comment, then a `// METHOD (root)/api/v1/...` comment (HTTP method, then the path).
- Authentication and roles are applied in one of three ways:

| Pattern                                                                         | Used when                                     | Example                |
| ------------------------------------------------------------------------------- | --------------------------------------------- | ---------------------- |
| `router.use(protect, restrictTo(...))`                                          | Every route needs the same role               | `userRoute.ts`         |
| `router.use(protect)`, then `restrictTo(...)` on single routes                  | Any signed-in user reads, only some can write | `priorityRuleRoute.ts` |
| `protect` on the single route that needs it (`router.get("/me", protect, ...)`) | The other routes are public                   | `authRoute.ts`         |

---

## 3. Authentication and Roles

**File:** [`src/middlewares/authMiddleware.ts`](../../src/middlewares/authMiddleware.ts)

### `protect`

1. Reads the access token from the `accessToken` cookie. Missing or empty → `401`.
2. Verifies the token and takes `userId` and `role` from it. Invalid or expired → `401`.
3. Reads the account status through `endSessionIfAccountInactiveService`, on every request.
4. If the account is inactive or missing: ends the session (revokes the refresh token, writes a `Signed out` audit log when a token was revoked, clears the auth cookies) → `401`.
5. Otherwise sets `req.user = { id, role }` and calls `next()`.

The role comes from the token, so a role change applies once the access token expires.

### `restrictTo(...roles)`

Runs after `protect`. No `req.user` → `401`. A role that is not listed → `403`.

---

## 4. Validation Middleware

**File:** [`src/middlewares/validation.ts`](../../src/middlewares/validation.ts)

Validates one part of the request (`body`, `query` or `params`) against a **Zod schema** before it reaches the controller.

```ts
const validation = (
  schema: z.ZodType,
  source: ValidationSource,
): RequestHandler => {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req[source]);

    if (!result.success) {
      // Validation failed: pass the error list to the error handler
      const errors = result.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      }));

      next(new AppError(400, "Validation failed", { errors }));
      return;
    }

    // Validation passed: store the parsed data
    if (source === "body") {
      req.validatedBody = result.data as Record<string, unknown>;
    } else if (source === "query") {
      req.validatedQuery = result.data as Record<string, unknown>;
    } else {
      req.validatedParams = result.data as Record<string, unknown>;
    }

    next();
  };
};
```

**Key points:**

- `safeParse()` never throws. It returns `{ success, data | error }`.
- On failure, `next(error)` **skips all remaining middleware** and goes to the global error handler.
- On success, the **parsed** data is stored on `req.validatedBody` / `req.validatedQuery` / `req.validatedParams`, with the schema's trimming, coercion and defaults applied (e.g. `page`, `limit` and `sortOrder` on list routes).
- Schemas are `.strict()`, so unknown fields are rejected.
- Express 5 makes `req.query` a read-only getter, so validated data is never written back onto `req.query` / `req.params` / `req.body`. The custom properties, and `req.user`, are declared in [`src/types/expressTypes.d.ts`](../../src/types/expressTypes.d.ts).

Zod schemas live in [`src/validations/`](../../src/validations/). Their inferred TypeScript types live in [`src/types/`](../../src/types/) (e.g. `type UpdateUserAccountStatusBody = z.infer<typeof updateUserAccountStatusSchema>`).

---

## 5. ID Conversion Middleware (optional)

**File:** [`src/middlewares/mongoObjectIdMiddleware.ts`](../../src/middlewares/mongoObjectIdMiddleware.ts)

List routes that filter ObjectId fields through `APIFeatures` add `mongoObjectIdQuery(fields)` after query validation:

```ts
// Api # 3
// GET (root)/api/v1/users
router.get(
  "/",
  validation(getUsersQuerySchema, "query"),
  mongoObjectIdQuery(["companyId"]),
  getUsers,
);
```

- It converts only the named values on `req.validatedQuery` to MongoDB Extended JSON (`{ $oid: value }`). A field that was not sent is skipped.
- It is route-specific: ids used by Prisma CRUD queries stay strings.
- Wrong wiring (no validated query, or a value that is not a string) is a plain `Error`, returned as a `500`.

---

## 6. Controller

**Files:** [`src/controllers/`](../../src/controllers/), e.g. [`userController.ts`](../../src/controllers/userController.ts)

The controller is a **thin** layer. It reads the input, calls services and sends the response. It has no business rules and never uses Prisma.

Every controller is wrapped in `catchAsync` and has a one-line `// FUNCTION:` comment above it:

```ts
// FUNCTION: activate or deactivate a user and return it
export const updateUserAccountStatus = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { id } = req.validatedParams as UserIdParams;
    const body = req.validatedBody as UpdateUserAccountStatusBody;

    const user = await updateUserService(id, body, req.user?.id ?? "");

    await createAuditLogService({
      actorUserId: req.user?.id ?? null,
      area: "users",
      action: "User account status updated",
      description: `The account status of ${getUserAuditLabel(user)} was set to ${user.accountStatus}`,
    });

    sendResponse(res, 200, {
      status: "success",
      message: "User account status updated successfully",
      data: { user },
    });
  },
);
```

**What a controller does:**

1. Reads input from `req.validatedBody` / `req.validatedQuery` / `req.validatedParams` (never from `req.body` / `req.query` / `req.params`), and the signed-in user from `req.user`. The auth controllers also read the refresh token cookie.
2. Calls one or more services (e.g. an update, then a read of the record with its relations).
3. For a tracked action, calls `createAuditLogService` after the action succeeds. A failed log write is reported on the server and never fails the request.
4. Calls `sendResponse`. The auth controllers also set or clear the auth cookies.

---

## 7. `catchAsync` Utility

**File:** [`src/utils/catchAsync.ts`](../../src/utils/catchAsync.ts)

A small wrapper that removes the need for `try/catch` in every async controller.

```ts
// FUNCTION: wrap an async controller and forward its errors to the global error handler
const catchAsync = (
  fn: (req: Request, res: Response, next: NextFunction) => Promise<void>,
): RequestHandler => {
  return (req: Request, res: Response, next: NextFunction): void => {
    fn(req, res, next).catch(next);
  };
};
```

Any `throw` or rejected `await` inside the controller (or a service it calls) is passed to `next(error)`, which routes it to the global error handler.

---

## 8. Service

**Files:** [`src/services/`](../../src/services/), e.g. [`userService.ts`](../../src/services/userService.ts)

Services hold all **business rules** and **database queries**. They know nothing about `req` or `res`.

```ts
// FUNCTION: return one company
export const getCompanyDetailsService = async (id: string) => {
  // Step 1: Find the company by id
  const company = await prisma.company.findUnique({
    where: { id },
  });

  // Step 2: Ensure the company exists
  if (!company) {
    throw new AppError(404, "Company not found");
  }

  return company;
};
```

**Key points:**

- Services receive plain data (never Express objects) and **return data**, which the controller puts in the response.
- Only services run database queries, using `prisma` from [`src/lib/prisma.ts`](../../src/lib/prisma.ts).
- They throw `AppError` for **expected failures** (e.g. not found, or a broken business rule).
- Prisma errors (`P2002`, `P2025`, `P2014`, `P2023`) bubble up, and the global error handler converts them.
- Unexpected errors (e.g. a database outage) bubble up and become a `500`.
- Sensitive fields are left out in the query itself (`omit`), and related records are returned as `<name>Details`.
- One service can serve several controllers: `getUserDetailsService` is used for a user's details and for `GET /api/v1/auth/me`.

### Paginated lists

List services use [`APIFeatures`](../../src/utils/apiFeatures.ts), which builds an `aggregateRaw` pipeline:

```ts
const { data, pagination } = await new APIFeatures<UserWithCompany>(
  prisma.user,
  query,
  basePipeline, // removes the secret fields, as aggregateRaw ignores omit
)
  .filter(["accountStatus", "companyId"]) // one value per field
  .filterIn("roles", "role") // role matches any value of the roles list
  .search(["email", "employeeId", "fullName"])
  .addStages([/* $lookup of companyDetails and of the rate history users */])
  .paginate()
  .exec();

return { users: data, pagination };
```

- The list is sorted by the query's `sortBy` / `sortOrder`, newest first by default.
- `exec()` converts MongoDB values back (`_id` → `id`, `$oid` → string, `$date` → `Date`).
- The controller sends the pagination inside `data`, next to the list.

---

## 9. `AppError` Class

**File:** [`src/utils/appError.ts`](../../src/utils/appError.ts)

Separates **operational errors** (expected, safe to show the client) from **programming errors** (bugs that must never reach the client).

```ts
class AppError extends Error {
  statusCode: number;
  status: "fail" | "error"; // "fail" for 4xx, otherwise "error"
  isOperational: boolean;   // always true: marks it as a known error
  data: unknown;            // optional extra context (e.g. validation error list)

  constructor(statusCode: number, message: string, data: unknown = null) { ... }
}
```

- The request is wrong → `new AppError(400 | 401 | 403 | 404, "...")`.
- Never use it for programming bugs. Let those throw normally.

---

## 10. Global Error Handler

**File:** [`src/controllers/errorController.ts`](../../src/controllers/errorController.ts)

Registered last in `app.ts` with `app.use(globalErrorHandler)`. Every error passed to `next(err)` ends here and is turned into an `AppError`:

| Error                                         | Response                                               |
| --------------------------------------------- | ------------------------------------------------------ |
| `AppError`                                    | Sent as it is                                          |
| Prisma `P2002` (unique value exists)          | `400` `A record with this value already exists`        |
| Prisma `P2025` (record not found)             | `404` `<Model> not found`                              |
| Prisma `P2014` (record still in use)          | `400` `This record is still used by other records ...` |
| Prisma `P2023` (malformed id)                 | `400` `Invalid id format`                              |
| Malformed JSON body                           | `400` `Invalid JSON in request body`                   |
| Body over 10kb                                | `413` `Request body is too large`                      |
| Anything else (logged as `UNEXPECTED ERROR:`) | `500` generic message, no internal details             |

- It **must** keep exactly 4 parameters `(err, req, res, next)`. That is how Express recognises an error handler.

See [errorHandling.md](./errorHandling.md) for every error with example responses.

---

## 11. `sendResponse` Utility

**File:** [`src/utils/sendResponse.ts`](../../src/utils/sendResponse.ts)

A small helper that enforces one JSON response shape across the whole API.

```ts
sendResponse(res, statusCode, {
  status: "success" | "fail" | "error",
  message: string,
  data: unknown, // an object with named keys, e.g. { user } or { users, pagination }, or null
});
```

Every response, success or error, follows this shape (a CORS preflight has no body). `data` is never a bare array or value.

Before sending, it walks `data` and leaves out every `<name>Id` or `<name>Ids` field that sits beside a `<name>Details` field (`removeLookedUpIds` in [`commonUtil.ts`](../../src/utils/commonUtil.ts)). Services and controllers still receive the ids.

---

## Full Example: `PATCH /api/v1/users/:id/account-status`

```
Client sends:  PATCH /api/v1/users/6af6fa93.../account-status  { "accountStatus": "inactive" }
       │
       ▼
[morgan, helmet, cors]     log, security headers, CORS headers
       │
       ▼
[originMiddleware]         origin not allowed ─────────────────────► [globalErrorHandler] 403
       │
       ▼
[rate limiter]             over the limit ─────────────────────────► [globalErrorHandler] 429
       │
       ▼
[express.json]             invalid JSON / too large ───────────────► [globalErrorHandler] 400 / 413
       │
       ▼
[cookieParser, sanitizing]
       │
       ▼
[userRouter: protect]      no or bad token, inactive account ──────► [globalErrorHandler] 401
       │                   sets req.user
       ▼
[restrictTo]               not an administrator ───────────────────► [globalErrorHandler] 403
       │
       ▼
[validation (params)]      FAIL ───────────────────────────────────► [globalErrorHandler] 400
       │                   PASS → req.validatedParams
       ▼
[validation (body)]        FAIL ───────────────────────────────────► [globalErrorHandler] 400
       │                   PASS → req.validatedBody
       ▼
[catchAsync → updateUserAccountStatus]
       │
       ▼
[updateUserService]        own account ────────────────────────────► [globalErrorHandler] 403
       │                   no such user ───────────────────────────► [globalErrorHandler] 404
       │                   returns the updated user
       ▼
[createAuditLogService]    records the change (a failure is only logged on the server)
       │
       ▼
[sendResponse]             200 { status, message, data: { user } }
       │
       ▼
Client receives JSON response
```

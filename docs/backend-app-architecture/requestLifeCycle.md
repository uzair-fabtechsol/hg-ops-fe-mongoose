# API Request Lifecycle

This document explains how an HTTP request flows through the backend, from the moment it arrives until a response is sent back.

---

## Overview

Every request passes through these layers in order:

```
HTTP Request
     │
     ▼
  app.ts middleware (logging → security → rate limit → parsing → sanitizing → database connection)
     │
     ▼
  Router  ──►  Validation  ──►  Controller (catchAsync)  ──►  Service  ──►  Model
                   │                     │                       │
                   │ (fail)              │ (throws)              │ (throws AppError)
                   ▼                     ▼                       ▼
               Global Error Handler ◄── any next(err) or thrown error
                          │
                          ▼
                 HTTP Response (JSON)
```

A route without input has no validation step.

The code samples below use a `user` resource to illustrate each layer.

---

## 1. App-level middleware

**File:** [`src/app.ts`](../../src/app.ts)

`app.set("trust proxy", 1)` makes `req.ip` the real client IP behind one proxy. The following then run for a request, in this order:

| #   | Middleware           | What it does                                                                              | Can fail with |
| --- | -------------------- | ----------------------------------------------------------------------------------------- | ------------- |
| 1   | `morgan`             | Logs the request (`dev` format in development, `combined` otherwise)                      |               |
| 2   | `helmet`             | Sets the security headers                                                                 |               |
| 3   | `cors`               | Allows the origins in `ALLOWED_ORIGINS`, with credentials. Answers a preflight with `204` |               |
| 4   | `GET /health`        | Health check. Answers here, so the later steps do not run for it                          |               |
| 5   | `originMiddleware`   | Rejects a request whose `Origin` (or `Referer`) is missing or not in `ALLOWED_ORIGINS`    | `403`         |
| 6   | Rate limiter         | `/api` paths only: 100 requests per IP per 30 minutes                                     | `429`         |
| 7   | `express.json`       | Parses the JSON body into `req.body`, up to 10kb                                          | `400`, `413`  |
| 8   | `cookieParser`       | Reads the cookies into `req.cookies`                                                      |               |
| 9   | `sanitize`           | Removes keys starting with `$` or containing `.`, and escapes HTML in every string        |               |
| 10  | `databaseMiddleware` | `/api` paths only: waits for the shared database connection, opening it if needed         | `503`         |
| 11  | Feature routers      | One per resource, e.g. `app.use("/api/v1/<entities>", <entity>Router)`                    |               |
| 12  | Catch-all            | Any request that no route answered, including `/`                                         | `404`         |
| 13  | `globalErrorHandler` | Turns every error into a response. Always last                                            |               |

`app.ts` imports `src/lib/db.ts` before anything else, so the global plugin that turns off `__v` is registered before the routers load the models.

`databaseMiddleware` calls `connectDB()`, which returns the one shared connection attempt. On a long-running server, `server.ts` has already connected at startup, so it returns at once. On a serverless host (e.g. Vercel), `server.ts` never runs, so the first `/api` request of each instance opens the connection and later requests on that instance reuse it. A failed attempt is logged and forgotten, so the next request tries again.

`sanitize` applies to `req.body` and `req.query`. It is also written for `req.params`, but the router sets `req.params` again for each matched route, so path parameters are protected by their validation schemas.

---

## 2. Router

**Files:** [`src/routes/`](../../src/routes/)

The router maps an HTTP method and path to a chain of middleware and a controller. The chain runs **left to right**.

```ts
const router = Router();

// Api # 4
// PATCH (root)/api/v1/users/:id
router.patch(
  "/:id",
  validation(userIdParamsSchema, "params"), // runs first
  validation(updateUserSchema, "body"), // runs second
  updateUser, // runs last
);

export default router;
```

- The router only wires things together, with no business logic.
- Each route has two comment lines above it: a numbered `// Api # N` comment, then a `// METHOD (root)/api/v1/...` comment.

---

### Authentication: `protect`

**File:** [`src/middlewares/authMiddleware.ts`](../../src/middlewares/authMiddleware.ts)

Added before validation on routes that need a signed-in user (`router.get("/me", protect, getMe)`):

1. Reads the access token from the `accessToken` cookie. Missing or empty → `401`.
2. Verifies the token and takes `userId` and `role` from it. Invalid or expired → `401`.
3. Reads the account status through `endSessionIfAccountInactiveService`, on every request.
4. If the account is inactive or missing: revokes the stored refresh token, clears the auth cookies → `401`.
5. Otherwise sets `req.user = { id, role }` and calls `next()`.

The role comes from the token, so a role change applies once the access token expires.

---

### Roles: `restrictTo(...roles)`

Runs after `protect`. No `req.user` → `401`. A role that is not listed → `403`. A router whose routes all need the same role applies both at once: `router.use(protect, restrictTo("administrator"))`.

---

## 3. Validation Middleware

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
      const errors = result.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      }));

      next(new AppError(400, "Validation failed", { errors }));
      return;
    }

    const data = result.data as Record<string, unknown>;

    if (source === "body") {
      req.validatedBody = data;
    } else if (source === "query") {
      req.validatedQuery = data;
    } else {
      req.validatedParams = data;
    }

    next();
  };
};
```

**Key points:**

- `safeParse()` never throws. It returns `{ success, data | error }`.
- On failure, `next(error)` **skips all remaining middleware** and goes to the global error handler.
- On success, the **parsed** data (trimmed, coerced, with defaults) is stored on `req.validatedBody` / `req.validatedQuery` / `req.validatedParams`.
- Schemas are strict objects, so unknown fields are rejected.
- Express 5 makes `req.query` a read-only getter, so validated data is never written back onto `req.query` / `req.params` / `req.body`. The custom properties are declared in [`src/types/expressTypes.d.ts`](../../src/types/expressTypes.d.ts).

Zod schemas live in [`src/validations/`](../../src/validations/). Their inferred TypeScript types live in [`src/types/`](../../src/types/) (e.g. `type UpdateUserBody = z.infer<typeof updateUserSchema>`).

---

### ObjectId conversion (optional)

**File:** [`src/middlewares/mongoObjectIdMiddleware.ts`](../../src/middlewares/mongoObjectIdMiddleware.ts)

List routes that filter an ObjectId field through `APIFeatures` add `mongoObjectIdQuery(fields)` after query validation:

```ts
router.get(
  "/",
  validation(getAuditLogsQuerySchema, "query"),
  mongoObjectIdQuery(["actorUserId"]),
  getAuditLogs,
);
```

- It converts only the named values on `req.validatedQuery` to ObjectIds, because `Model.aggregate` does not cast strings. A field that was not sent is skipped.
- Wrong wiring (no validated query, or a value that is not an ObjectId string) is a plain `Error`, returned as a `500`.

---

## 4. Controller

**Files:** [`src/controllers/`](../../src/controllers/)

The controller is a **thin** layer. It reads the input, calls services and sends the response. It has no business rules and never imports a model.

```ts
// FUNCTION: update a user and return it
export const updateUser = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { id } = req.validatedParams as UserIdParams;
    const body = req.validatedBody as UpdateUserBody;

    const user = await updateUserService(id, body);

    sendResponse(res, 200, {
      status: "success",
      message: "User updated successfully",
      data: { user },
    });
  },
);
```

**What a controller does:**

1. Reads input from `req.validatedBody` / `req.validatedQuery` / `req.validatedParams`, never from `req.body` / `req.query` / `req.params`.
2. Calls one or more services.
3. Calls `sendResponse`, once, as its last step.

---

## 5. `catchAsync` Utility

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

Any `throw` or rejected `await` inside the controller, or a service it calls, is passed to `next(error)`, which routes it to the global error handler.

---

## 6. Service

**Files:** [`src/services/`](../../src/services/)

Services hold all **business rules** and **database queries**. They know nothing about `req` or `res`.

```ts
// FUNCTION: return one user
export const getUserDetailsService = async (id: string) => {
  // Step 1: Find the user by id
  const user = await UserModel.findById(id);

  // Step 2: Ensure the user exists
  if (!user) {
    throw new AppError(404, "User not found");
  }

  return user;
};
```

**Key points:**

- Services receive plain data (never Express objects) and **return data**, which the controller puts in the response.
- Only services use models, from [`src/models/`](../../src/models/).
- They throw `AppError` for **expected failures** (e.g. not found, or a broken business rule).
- Mongoose and MongoDB errors (`CastError`, `ValidationError`, duplicate key) bubble up, and the global error handler converts them.
- Unexpected errors (e.g. a database outage) bubble up and become a `500`.

### Paginated lists

List services use [`APIFeatures`](../../src/utils/apiFeatures.ts), which builds a pipeline and runs it with `Model.aggregate`:

```ts
const { data, pagination } = await new APIFeatures<AuditLog>(
  AuditLogModel,
  query,
  basePipeline, // stages that must run before filtering, often empty
)
  .filter(["area", "actorUserId"]) // one value per field
  .search(["action", "description"])
  .addStages([/* $lookup of actorUserDetails, without secret fields */])
  .paginate()
  .exec();

return { auditLogs: data, pagination };
```

- The list is sorted by the query's `sortBy` / `sortOrder`, newest first by default, with `_id` as the tie-breaker.
- The controller sends the pagination inside `data`, next to the list.

---

## 7. `AppError` Class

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

- The request is wrong → `new AppError(400 | 404 | ..., "...")`.
- Never use it for programming bugs. Let those throw normally.

---

## 8. Global Error Handler

**File:** [`src/controllers/errorController.ts`](../../src/controllers/errorController.ts)

Registered last in `app.ts` with `app.use(globalErrorHandler)`. Every error passed to `next(err)` ends here and is turned into an `AppError`:

| Error                                         | Response                                          |
| --------------------------------------------- | ------------------------------------------------- |
| `AppError`                                    | Sent as it is                                     |
| Mongoose `CastError`                          | `400` `Invalid value for field "<path>"`          |
| Mongoose `ValidationError`                    | `400` `Validation failed` with per-field messages |
| MongoDB duplicate key (`11000`)               | `400` `A record with this value already exists`   |
| Malformed JSON body                           | `400` `Invalid JSON in request body`              |
| Body over 10kb                                | `413` `Request body is too large`                 |
| Malformed URL (`URIError`)                    | `400` `The URL contains invalid characters`       |
| Anything else (logged as `UNEXPECTED ERROR:`) | `500` generic message, no internal details        |

- It **must** keep exactly 4 parameters `(err, req, res, next)`. That is how Express recognizes an error handler.

See [errorHandling.md](./errorHandling.md) for every error with example responses.

---

## 9. `sendResponse` Utility

**File:** [`src/utils/sendResponse.ts`](../../src/utils/sendResponse.ts)

A small helper that enforces one JSON response shape across the whole API.

```ts
sendResponse(res, statusCode, {
  status: "success" | "fail" | "error",
  message: string,
  data: unknown, // an object with named keys, e.g. { user } or { users }, or null
});
```

Every response, success or error, follows this shape (a CORS preflight has no body). `data` is never a bare array or value.

Before sending, it walks `data` and leaves out every `<name>Id` or `<name>Ids` field that sits beside a `<name>Details` field (`removeLookedUpIds` in [`commonUtil.ts`](../../src/utils/commonUtil.ts)). Services and controllers still receive the ids. A CSV download is streamed directly and does not use `sendResponse`.

What each API sends (after this step) is the frontend contract: it is described in the resource's guide in [`docs/api-integration-guides/`](../api-integration-guides/) and typed in its file in [`src/response-types/`](../../src/response-types/). A change to a response, a message or a request field updates both.

---

## Full Example: `PATCH /api/v1/users/:id`

```
Client sends:  PATCH /api/v1/users/6af6fa93...  { "fullName": "Ali Khan" }
       │
       ▼
[morgan, helmet, cors]     log, security headers, CORS headers
       │
       ▼
[rate limiter]             over the limit ─────────────────────────► [globalErrorHandler] 429
       │
       ▼
[express.json]             invalid JSON / too large ───────────────► [globalErrorHandler] 400 / 413
       │
       ▼
[sanitize]                 removes $ keys, escapes HTML
       │
       ▼
[validation (params)]      FAIL ───────────────────────────────────► [globalErrorHandler] 400
       │                   PASS → req.validatedParams
       ▼
[validation (body)]        FAIL ───────────────────────────────────► [globalErrorHandler] 400
       │                   PASS → req.validatedBody
       ▼
[catchAsync → updateUser]
       │
       ▼
[updateUserService]        no such user ───────────────────────────► [globalErrorHandler] 404
       │                   returns the updated user
       ▼
[sendResponse]             200 { status, message, data: { user } }
       │
       ▼
Client receives JSON response
```

# Error Handling

This document describes every way an error can happen in the application, how it is handled and what the client receives.

## 1. Files involved

| File                                                                                           | Role in error handling                                             |
| ---------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| [src/utils/appError.ts](../../src/utils/appError.ts)                                           | `AppError`, the class for expected (operational) errors            |
| [src/utils/catchAsync.ts](../../src/utils/catchAsync.ts)                                       | Forwards errors from async controllers to the global error handler |
| [src/utils/sendResponse.ts](../../src/utils/sendResponse.ts)                                   | The single response shape                                          |
| [src/controllers/errorController.ts](../../src/controllers/errorController.ts)                 | The global error handler                                           |
| [src/app.ts](../../src/app.ts)                                                                 | Middleware order, rate limit error, unknown route error            |
| [src/middlewares/originMiddleware.ts](../../src/middlewares/originMiddleware.ts)               | Rejects requests from other origins (403)                          |
| [src/middlewares/authMiddleware.ts](../../src/middlewares/authMiddleware.ts)                   | Sign-in, inactive account (401) and role (403) errors              |
| [src/middlewares/validation.ts](../../src/middlewares/validation.ts)                           | Turns Zod failures into `AppError(400, ...)`                       |
| [src/middlewares/mongoObjectIdMiddleware.ts](../../src/middlewares/mongoObjectIdMiddleware.ts) | Reports wrong middleware wiring (500)                              |
| [src/utils/authUtil.ts](../../src/utils/authUtil.ts)                                           | Turns every token failure into a 401                               |
| `src/services/*.ts`                                                                            | Business rule errors                                               |
| [src/services/auditLogService.ts](../../src/services/auditLogService.ts)                       | Catches a failed audit log write                                   |
| [src/lib/env.ts](../../src/lib/env.ts)                                                         | Stops the startup on bad configuration                             |
| [src/server.ts](../../src/server.ts)                                                           | Startup failures, process-level errors, shutdown                   |

## 2. Overview

- Code throws, or passes to `next()`, an `AppError` for every **expected** error: bad input, not found, forbidden and so on.
- Every error raised during a request ends in one place, the global error handler, unless the code deliberately catches it (see [section 10](#10-errors-that-are-caught-and-not-returned)).
- Known Prisma and body parser errors are converted into `AppError`s there.
- Any **unknown** error is logged on the server and the client receives a generic 500. Stack traces and internal details are never sent.
- Errors outside requests (configuration, startup, process level) are handled in `server.ts`.

```
Request → middleware → controller → service → Prisma
              │              │          │        │
              └── next(err) ─┴──── throw / rejected promise
                                   ▼
                          globalErrorHandler
                                   ▼
                      { status, message, data }
```

## 3. Response shape

Every response, success or error, is sent through `sendResponse`:

```json
{
  "status": "success" | "fail" | "error",
  "message": "string",
  "data": null
}
```

| `status`  | When                       |
| --------- | -------------------------- |
| `success` | 2xx                        |
| `fail`    | 4xx (the request is wrong) |
| `error`   | 5xx (the server failed)    |

`data` holds structured details when there are any (see [section 8](#8-error-data-shapes)), otherwise `null`.

The one response without this body is a CORS preflight (`OPTIONS`), which is answered with an empty `204`.

### Status codes the API returns

| Code  | Meaning                                                        | Source                                                             |
| ----- | -------------------------------------------------------------- | ------------------------------------------------------------------ |
| `400` | Invalid input or a broken business rule                        | Validation, services, Prisma `P2002` / `P2014` / `P2023`, bad JSON |
| `401` | Not signed in, wrong credentials, bad token, inactive session  | `protect`, `restrictTo`, auth service                              |
| `403` | Origin or role not allowed, inactive sign-in, forbidden action | Origin check, `restrictTo`, services                               |
| `404` | Record or route not found                                      | Services, Prisma `P2025`, catch-all route                          |
| `409` | The record changed while it was being updated                  | Services                                                           |
| `413` | Request body larger than 10kb                                  | Body parser                                                        |
| `429` | Too many requests                                              | Rate limiter                                                       |
| `500` | Unexpected failure                                             | Anything not recognised                                            |

## 4. Building blocks

### `AppError`

```ts
class AppError extends Error {
  statusCode: number;
  status: "fail" | "error"; // "fail" for 4xx, otherwise "error"
  isOperational: boolean;   // always true
  data: unknown;            // optional details, null by default

  constructor(statusCode: number, message: string, data: unknown = null) { ... }
}
```

```ts
throw new AppError(404, "User not found");
throw new AppError(
  404,
  "One or more of the selected companies were not found. Refresh the company list and select them again",
  {
    companyIds: ["673f443b2fcf79db12a34599"],
  },
);
```

- Use it for every expected error, from any layer.
- Its `message` and `data` are sent to the client exactly as written, so they must never contain secrets or internal details.
- The global handler recognises it with `instanceof AppError`. `isOperational` is set but not read.
- The handler does **not** log an `AppError`, even a 500 one. Only the request log line is written.
- Never use it for programming bugs. Let those throw normally so they are logged and returned as a 500.

### How an error reaches the handler

| Raised in                         | How it is forwarded                                                                                               |
| --------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| Controller, or a service it calls | `throw` / rejected promise → `catchAsync` → `next(err)`                                                           |
| Middleware                        | `next(err)` (`originMiddleware`, `restrictTo`, `validation`, `mongoObjectIdQuery`, rate limiter, catch-all route) |
| `protect`                         | `next(err)`, using `try/catch` around token verification and the account check                                    |
| Body parser, router               | Passed to `next(err)` by Express itself                                                                           |

`catchAsync`:

```ts
const catchAsync = (fn) => (req, res, next) => {
  fn(req, res, next).catch(next);
};
```

Every controller is wrapped in it, so controllers contain no `try/catch`. Express 5 also forwards rejected promises by itself; the wrapper keeps the pattern explicit.

### The global error handler

```ts
const globalErrorHandler = (
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void => {
  let error: AppError;

  if (err instanceof AppError) {
    error = err;
  } else if (
    err instanceof Prisma.PrismaClientKnownRequestError &&
    err.code === "P2002"
  ) {
    error = handleUniqueConstraintError(err);
  } else if (
    err instanceof Prisma.PrismaClientKnownRequestError &&
    err.code === "P2025"
  ) {
    error = handleRecordNotFoundError(err);
  } else if (
    err instanceof Prisma.PrismaClientKnownRequestError &&
    err.code === "P2014"
  ) {
    error = handleRelationViolationError(err);
  } else if (
    err instanceof Prisma.PrismaClientKnownRequestError &&
    err.code === "P2023"
  ) {
    error = handleInvalidIdError();
  } else if (
    err instanceof SyntaxError &&
    "type" in err &&
    err.type === "entity.parse.failed"
  ) {
    error = new AppError(400, "Invalid JSON in request body");
  } else if (
    "type" in err &&
    err.type === "entity.too.large" &&
    "status" in err &&
    err.status === 413
  ) {
    error = new AppError(413, "Request body is too large");
  } else {
    console.error("UNEXPECTED ERROR:", err);
    error = new AppError(500, "Something went wrong. Please try again later.");
  }

  sendResponse(res, error.statusCode, {
    status: error.status,
    message: error.message,
    data: error.data,
  });
};
```

- It is registered **last** in `app.ts` (`app.use(globalErrorHandler)`).
- It must keep all **4 parameters** `(err, req, res, next)`. That is how Express recognises an error handler.
- It does not check `res.headersSent`. Controllers send exactly one response, as their last step.
- `Prisma` is imported from the generated client: `import { Prisma } from "../generated/prisma/client"`.

## 5. Order of checks

A request is checked in this order, and the **first** failure is the response.

| #   | Step                                          | Failure                                                                                             |
| --- | --------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| 1   | Request logging, security headers             | None                                                                                                |
| 2   | CORS                                          | Answers a preflight with `204`. It raises no error: a disallowed origin simply gets no CORS headers |
| 3   | Origin check (all paths except `GET /health`) | `403`                                                                                               |
| 4   | Rate limit (`/api` only)                      | `429`                                                                                               |
| 5   | JSON body parser                              | `400`, `413` or `500`                                                                               |
| 6   | Cookie parser, input sanitizing               | None: unsafe keys are removed and HTML is escaped silently                                          |
| 7   | Router: `protect`                             | `401`, or `500` if the account cannot be read                                                       |
| 8   | Router: `restrictTo`                          | `403`                                                                                               |
| 9   | Validation: `params`, then `body`; or `query` | `400`                                                                                               |
| 10  | Controller and service                        | Business rule and database errors                                                                   |
| 11  | No route matched                              | `404`                                                                                               |

What follows from this order:

- A request with bad JSON and no sign-in gets `400`, not `401`.
- A request with an invalid `:id` and an invalid body reports only the `:id` error.
- A router that applies `protect` to all its routes answers `401` for an unknown sub-path when the caller is not signed in, and `404` when the caller passes its checks.

## 6. Errors before the controller

### 6.1 Origin not allowed (403)

Where: `originMiddleware.ts`. The origin is read from the `Origin` header, or from `Referer` when `Origin` is missing. A missing, unreadable or unlisted value is rejected. The allowed list is `ALLOWED_ORIGINS`. `GET /health` is registered before this check in `app.ts`, so it is never rejected.

```json
{ "status": "fail", "message": "Request origin is not allowed", "data": null }
```

This response carries no CORS headers for a disallowed origin, so a browser shows a CORS error and the page cannot read the body.

### 6.2 Rate limit exceeded (429)

Where: `app.ts`. The limiter's `handler` calls `next(new AppError(429, ...))`.

- 100 requests per IP per 30 minutes on `/api` paths (`trust proxy` is 1, so the real client IP is used). The message below says "in an hour".
- Failed requests count too. Preflights and requests rejected by the origin check do not.
- The counter is kept in memory: it resets on restart and is separate for each server instance.
- The response has `RateLimit`, `RateLimit-Policy` and `Retry-After` headers.

```json
{
  "status": "fail",
  "message": "Too many requests from this IP, please try again in an hour",
  "data": null
}
```

### 6.3 Body errors

Where: `express.json({ limit: "10kb" })` and `errorController.ts`.

| Case                                                    | Response                                                                                                    |
| ------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| Malformed JSON, or a bare value such as `5` or `"text"` | `400` `Invalid JSON in request body`                                                                        |
| Body larger than 10kb                                   | `413` `Request body is too large`                                                                           |
| Unsupported charset or `Content-Encoding`               | `500` generic message (not mapped)                                                                          |
| Corrupt compressed body                                 | `500` generic message (not mapped)                                                                          |
| No `Content-Type: application/json`                     | The body is ignored, then validation fails with `400`: `Invalid input: expected object, received undefined` |

### 6.4 Malformed URL (500)

A path parameter with broken percent-encoding (e.g. `/api/v1/companies/%E0%A4%A`) raises a `URIError` in the router. It is not mapped, so it returns the generic `500`.

### 6.5 Authentication and roles

Where: `authMiddleware.ts` and `authUtil.ts`.

| Case                                                                          | Code  | Message                                             |
| ----------------------------------------------------------------------------- | ----- | --------------------------------------------------- |
| No `accessToken` cookie, or an empty one                                      | `401` | `You are not logged in. Please sign in to continue` |
| Token has a bad signature, is expired, or has a wrong payload or unknown role | `401` | `Invalid or expired access token`                   |
| Valid token, but the account is inactive or no longer exists                  | `401` | `This account is inactive`                          |
| `restrictTo` runs without a signed-in user                                    | `401` | `You are not logged in. Please sign in to continue` |
| The role is not allowed                                                       | `403` | `You do not have permission to perform this action` |

`verifyToken` converts **every** verification failure into the same 401, so the client cannot tell why a token was rejected.

After the token check, `protect` reads the account on every request. If it is inactive or missing, `protect` logs the session out before answering: `endSessionIfAccountInactiveService` revokes the stored refresh token, a `Signed out` audit log is written (only when a token was actually revoked) and both auth cookies are cleared. If the database fails during this check, the response is `500` and the cookies are not cleared.

### 6.6 Validation errors (400)

Where: `validation.ts`.

- Runs `schema.safeParse(req[source])` for `body`, `query` or `params`.
- Every Zod issue becomes `{ field, message }`. All issues of that source are returned together.
- `field` is the Zod path joined with dots (`email`, `companyIds.0`). It is `""` for an error about the whole object: an unknown key, a whole-object `.refine()`, or a body that is not an object.
- Every schema is `.strict()`, so unknown fields and query parameters are rejected.

```json
{
  "status": "fail",
  "message": "Validation failed",
  "data": {
    "errors": [
      { "field": "title", "message": "Title is required" },
      {
        "field": "targetDays",
        "message": "Invalid input: expected number, received string"
      }
    ]
  }
}
```

**Which message appears.** A custom message belongs to one check. `z.string().min(1, "Title is required")` shows it for an empty string, but a **missing** or wrongly typed field shows Zod's default. `z.email("...")` is different: its message also covers a missing value.

| Input                                           | Message                                                    |
| ----------------------------------------------- | ---------------------------------------------------------- |
| Missing string                                  | `Invalid input: expected string, received undefined`       |
| Wrong type                                      | `Invalid input: expected number, received string`          |
| Repeated query parameter (`?search=a&search=b`) | `Invalid input: expected string, received array`           |
| Missing or invalid enum                         | `Invalid option: expected one of "individual"\|"business"` |
| Unknown field                                   | `Unrecognized key: "extra"`                                |
| Body is an array                                | `Invalid input: expected object, received array`           |

**Custom messages**

| Area                                | Messages                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| ----------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Shared                              | `At least one field must be provided for update` (company, SOR line, variation rule, roofing risk assessment, roofing method statement, scaffolding risk assessment, scaffolding method statement and gang updates)                                                                                                                                                                                                                                                                                                                                                                    |
| Money (`rate`, `hourlyRate`)        | `Rate must be greater than 0`, `Rate is too large`, `Rate can have at most 2 decimal places`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| Auth                                | `Please provide a valid email address`, `Password is required`, `Employee ID must be 4 digits`, `PIN must be 4 digits`, `Access code is required`, `Send exactly one of: email + password, employeeId + pin, or accessCode`                                                                                                                                                                                                                                                                                                                                                            |
| Auth (admin signup, route disabled) | `Password must be at least 8 characters long`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| Users                               | `Full name cannot be empty`, `Please provide a valid email address`, `Invalid company ID format`, `Invalid user ID format`, `Effective date must be a date in YYYY-MM-DD format`, `Effective date cannot be in the past`, `Reason cannot be empty`                                                                                                                                                                                                                                                                                                                                     |
| Companies                           | `Registered business name is required`, `Registered business name cannot be empty`, `Please provide a valid email address`, `Full address is required`, `Invalid company ID format`                                                                                                                                                                                                                                                                                                                                                                                                    |
| Clients                             | `Full name is required`, `Please provide a valid email address`, `Phone is required`, `Full address is required`, `Invalid company ID format`, `At least one company is required`, `Duplicate company IDs are not allowed`, `Invalid client ID format`, `Send at least one field to update`                                                                                                                                                                                                                                                                                            |
| SOR lines                           | `Code is required`, `Code cannot be empty`, `Description is required`, `Description cannot be empty`, `Invalid company ID format`, `Invalid SOR line ID format`                                                                                                                                                                                                                                                                                                                                                                                                                        |
| Gang settings                       | `Max members per gang must be a whole number`, `Max members per gang must be at least 1`, `Understaffed threshold must be a whole number`, `Understaffed threshold must be at least 1`, `Understaffed threshold cannot be more than max members per gang`, `Send at least one field to update`                                                                                                                                                                                                                                                                                         |
| Audit logs                          | `Invalid actor user ID format`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| Priority rules                      | `Title is required`, `Description is required`, `Target days must be at least 1`, `Invalid priority rule ID format`                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| Variation rules                     | `Title is required`, `Title cannot be empty`, `Description is required`, `Description cannot be empty`, `Invalid variation rule ID format`                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| Roofing risk assessments            | `Hazard title is required`, `Hazard title cannot be empty`, `Question text is required`, `Question text cannot be empty`, `Help text cannot be empty`, `Invalid roofing risk assessment ID format`                                                                                                                                                                                                                                                                                                                                                                                     |
| Roofing method statements           | `Step order must be a whole number`, `Step order must be at least 1`, `Step order cannot be more than 1000`, `Title is required`, `Title cannot be empty`, `Description cannot be empty`, `Invalid roofing method statement ID format`                                                                                                                                                                                                                                                                                                                                                 |
| Scaffolding risk assessments        | `Select at least one activity type`, `Duplicate activity types are not allowed`, `Hazard title is required`, `Hazard title cannot be empty`, `Question text is required`, `Question text cannot be empty`, `Help text cannot be empty`, `Invalid scaffolding risk assessment ID format`                                                                                                                                                                                                                                                                                                |
| Scaffolding method statements       | `Step order must be a whole number`, `Step order must be at least 1`, `Step order cannot be more than 1000`, `Title is required`, `Title cannot be empty`, `Description cannot be empty`, `Invalid scaffolding method statement ID format`                                                                                                                                                                                                                                                                                                                                             |
| Gangs                               | `Gang code is required`, `Invalid company ID format`, `Invalid user ID format`, `Duplicate gang member IDs are not allowed`, `The gang leader cannot also be a gang member`, `Invalid gang ID format`, `Gang code cannot be empty`, `Cover status must be present, covered or uncovered`, `Cover reason is required`, `Cover start date must be a date in YYYY-MM-DD format`, `Cover start date must be before cover end date`, `Invalid member ID format`, `Cover end date must be a date in YYYY-MM-DD format`, `Cover end date cannot be in the past. Choose today or a later date` |

Fields and checks without a custom message use Zod's default.

### 6.7 ObjectId conversion (500)

Where: `mongoObjectIdMiddleware.ts`. These mean a route is wired wrongly, so they are plain `Error`s: logged, and returned as a 500.

- `MongoDB ObjectId query middleware must run after query validation`
- `Validated query field "<field>" must be a string before ObjectId conversion`

### 6.8 Unknown routes (404)

Where: `app.ts`, after all routers.

```ts
app.all("/{*splat}", (req, _res, next) => {
  next(
    new AppError(
      404,
      `Cannot find ${req.method} ${req.originalUrl} on this server`,
    ),
  );
});
```

```json
{
  "status": "fail",
  "message": "Cannot find GET /api/v1/nope on this server",
  "data": null
}
```

The disabled admin signup route returns this 404 too.

## 7. Business errors by area

All are `AppError`s thrown by services. `data` is `null` unless shown.

### Auth

| Code  | Message                            | When                                                                                                                  |
| ----- | ---------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `401` | `Invalid email or password`        | Office sign-in: unknown email, wrong password or wrong role                                                           |
| `401` | `Invalid employee ID or PIN`       | Field sign-in: unknown employee ID, wrong PIN or wrong role                                                           |
| `401` | `Invalid access code`              | Wallboard sign-in: wrong code, wrong role or no wallboard user                                                        |
| `403` | `This account is inactive`         | Sign-in: correct credentials, inactive account                                                                        |
| `401` | `This account is inactive`         | Any protected route: inactive or missing account (thrown by `protect`, see 6.5)                                       |
| `401` | `Refresh token is missing`         | Rotate: no refresh token cookie                                                                                       |
| `401` | `Invalid or expired refresh token` | Rotate: bad or expired token, user missing or inactive, token already replaced, or a concurrent request used it first |
| `400` | `Unsupported sign-in method`       | Safety net, not reachable after validation                                                                            |

- Sign-in gives the same message for an unknown user, a wrong secret and a wrong role, so accounts and their roles cannot be discovered.
- Presenting an already replaced refresh token also **revokes** the stored token, so the session must sign in again.
- Logout returns `200` and clears the cookies even with a missing, invalid or old token. If the database fails during logout, it returns `500` and the cookies are not cleared.
- The admin signup service throws `Admin signup is disabled for security reasons` (400). Its route is disabled.

### Users

| Code  | Message                                                                                                                                                                               | When                                                     |
| ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------- |
| `400` | `Hourly rate is not allowed for this role`                                                                                                                                            | Create or rate update for a non-field role               |
| `400` | `Effective date and reason require an hourly rate`                                                                                                                                    | Create                                                   |
| `400` | `The user already has this hourly rate`                                                                                                                                               | Rate update                                              |
| `409` | `The user was changed by another request. Please try again`                                                                                                                           | Rate update, when the user changed after it was read     |
| `400` | `Company is not allowed for this role`                                                                                                                                                | Create                                                   |
| `400` | `Company is required for this role`                                                                                                                                                   | Create                                                   |
| `404` | `Company not found`                                                                                                                                                                   | Create                                                   |
| `400` | `Full name is required for this role`                                                                                                                                                 | Create office or field user                              |
| `400` | `Email is required for this role`                                                                                                                                                     | Create office user                                       |
| `400` | `A user with this email already exists`                                                                                                                                               | Create office user                                       |
| `400` | `Email is not allowed for this role`                                                                                                                                                  | Create field user                                        |
| `400` | `Full name and email are not allowed for this role`                                                                                                                                   | Create wallboard                                         |
| `400` | `A wallboard user already exists`                                                                                                                                                     | Create wallboard                                         |
| `500` | `Could not generate a unique employee ID`                                                                                                                                             | Create field user, after 20 attempts (`status: "error"`) |
| `400` | `Unsupported role`                                                                                                                                                                    | Safety net, not reachable after validation               |
| `403` | `You cannot change your own account status`                                                                                                                                           | Account status update                                    |
| `400` | `Only a scaffolding operative can be made an inspector`                                                                                                                               | Inspector update                                         |
| `404` | `User not found`                                                                                                                                                                      | Details, updates and delete                              |
| `403` | `You cannot delete your own account`                                                                                                                                                  | Delete                                                   |
| `400` | `The company of this user cannot be changed because they are the leader, a member or a cover in <n> gang(s)` (`data: { gangs }`)                                                      | Update                                                   |
| `400` | `<user> cannot be deleted because gangs or history records use this user. Make the account inactive instead` (`data: { gangs, gangHistories, jobHistories, auditLogs, rateChanges }`) | Delete                                                   |

The user update also returns the company, email, full name and wallboard errors listed above for create.

Creating a user checks in this order: hourly rate, company, then the role's own fields.

### Companies

| Code  | Message                                                                                                                                                                         | When                    | `data`                                                 |
| ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------- | ------------------------------------------------------ |
| `400` | `A company with this registered business name already exists`                                                                                                                   | Create, update          |                                                        |
| `400` | `A company with this company registration number already exists`                                                                                                                | Create, update          |                                                        |
| `404` | `Company not found`                                                                                                                                                             | Details, update, delete |                                                        |
| `400` | `<company> cannot be made inactive because it has <n> active contract(s), <n> unfinished job(s) and <n> active gang(s). Complete or deactivate them first`                      | Update                  | `{ activeContracts, unfinishedJobs, activeGangs }`     |
| `400` | `<company> cannot be deleted because other records use it (users: <n>, clients: <n>, SOR lines: <n>, contracts: <n>, jobs: <n>, gangs: <n>). Make the company inactive instead` | Delete                  | `{ users, clients, sorLines, contracts, jobs, gangs }` |

### Clients

| Code  | Message                                                                                                                                   | When                   | `data`           |
| ----- | ----------------------------------------------------------------------------------------------------------------------------------------- | ---------------------- | ---------------- |
| `400` | `<name> is a business client, so a registered business name is required. Add it and try again`                                            | Create, update         |                  |
| `400` | `<name> is an individual client, so business details are not allowed. Remove the registered business name, company number and VAT number` | Create, update         |                  |
| `400` | `<name> came from a platform, so both the platform name and the platform reference are required. Add them and try again`                  | Create, update         |                  |
| `400` | `<name> is a private client, so a platform name and reference are not allowed. Remove them or set the source type to platform`            | Create, update         |                  |
| `404` | `One or more of the selected companies were not found. Refresh the company list and select them again`                                    | Create, update         | `{ companyIds }` |
| `404` | `The selected client was not found. Refresh the client list and select it again`                                                          | Update, status, delete |                  |

Client delete, and client update that removes a company, are also blocked:

| Code  | Message                                                                                                                           | When   | `data`                |
| ----- | --------------------------------------------------------------------------------------------------------------------------------- | ------ | --------------------- |
| `400` | `<name> cannot be deleted because they have <n> job(s) and <n> contract(s). Make the client inactive instead`                     | Delete | `{ jobs, contracts }` |
| `400` | `A company cannot be removed from <name> because it has <n> job(s) and <n> contract(s) with them. Keep the company on the client` | Update | `{ jobs, contracts }` |

### Jobs

| Code  | Message                                                                                                           | When   |
| ----- | ----------------------------------------------------------------------------------------------------------------- | ------ |
| `404` | `The selected <company, client, priority rule or contract> was not found. Refresh the <list> and select it again` | Create |
| `400` | `<company> is inactive, so a job cannot be created for it. Activate the company and try again`                    | Create |
| `400` | `<client> is inactive, so a job cannot be created for them. Activate the client and try again`                    | Create |
| `400` | `<client> is not linked to <company>, so a job cannot be created. Add the company to the client and try again`    | Create |
| `400` | `Contract <reference> is not for this client and company. Select one of their contracts`                          | Create |
| `400` | `Contract <reference> is inactive, so a job cannot be created under it. Activate it or select another contract`   | Create |

Job reads, updates and deletes (an update runs the checks above with "updated" in place of "created"):

| Code  | Message                                                                                                                  | When         | `data`          |
| ----- | ------------------------------------------------------------------------------------------------------------------------ | ------------ | --------------- |
| `404` | `The selected job was not found. Refresh the job list and select it again`                                               | Read, change |                 |
| `400` | The source rule messages, joined                                                                                         | Update       | `{ errors }`    |
| `400` | `Give a reason for changing the priority or a due date`                                                                  | Update       |                 |
| `400` | `The job type, company and contract of this job cannot be changed because it has <n> visit(s). Create a new job instead` | Update       | `{ jobVisits }` |
| `400` | `This job cannot be deleted because it has <n> visit(s)`                                                                 | Delete       | `{ jobVisits }` |

### SOR lines

| Code  | Message              | When                         | `data` |
| ----- | -------------------- | ---------------------------- | ------ |
| `404` | `Company not found`  | Create, company change       |        |
| `404` | `SOR line not found` | Details, update              |        |
| `404` | `SorLine not found`  | Delete (from Prisma `P2025`) |        |

### Contracts

| Code  | Message                                                                                                             | When    | `data`           |
| ----- | ------------------------------------------------------------------------------------------------------------------- | ------- | ---------------- |
| `404` | `The selected company was not found. Refresh the company list and select it again`                                  | Create  |                  |
| `404` | `The selected client was not found. Refresh the client list and select it again`                                    | Create  |                  |
| `400` | `<client> is not linked to <company>, so a contract cannot be created. Add the company to the client and try again` | Create  |                  |
| `400` | `A contract with the reference <reference> already exists. Use a different reference`                               | Create  |                  |
| `404` | `The selected contract was not found. Refresh the contract list and select it again`                                | Details |                  |
| `404` | `One or more of the selected SOR lines were not found. Refresh the SOR line list and select them again`             | Create  | `{ sorLineIds }` |
| `400` | `The SOR lines <codes> do not belong to <company>. Select only SOR lines of that company`                           | Create  | `{ sorLineIds }` |

The SOR line, selected company, selected client, reference and contract "not found" errors above also apply to the contract update; "not found" also applies to delete. Update and delete add:

| Code  | Message                                                                                                                                       | When   | `data`                       |
| ----- | --------------------------------------------------------------------------------------------------------------------------------------------- | ------ | ---------------------------- |
| `400` | `The client and company of contract <reference> cannot be changed because <n> job(s) use it. Create a new contract instead`                   | Update | `{ jobs }`                   |
| `400` | `<client> is not linked to <company>, so the contract cannot be moved to them. Add the company to the client and try again`                   | Update |                              |
| `400` | `End date cannot be before start date. Change one of the dates and try again`                                                                 | Update |                              |
| `400` | `The dates of contract <reference> cannot be changed because <n> job visit(s) would fall outside them. Choose dates that include every visit` | Update | `{ jobVisits }`              |
| `400` | `Contract <reference> cannot be made inactive because <n> job(s) are not completed. Complete them first`                                      | Update | `{ unfinishedJobs }`         |
| `400` | `The SOR lines <codes> cannot be removed because job visits have used them. Keep them on the contract`                                        | Update | `{ sorLineIds }`             |
| `400` | `Contract <reference> cannot be deleted because jobs or job visits use it. Make it inactive instead`                                          | Delete | `{ jobs, jobVisitSorLines }` |

### Gang settings

| Code  | Message                                                           | When   | `data`                                         |
| ----- | ----------------------------------------------------------------- | ------ | ---------------------------------------------- |
| `404` | `<Roofing or Scaffolding> gang setting not found`                 | Update |                                                |
| `400` | `Understaffed threshold cannot be more than max members per gang` | Update | `{ understaffedThreshold, maxMembersPerGang }` |

### Gangs

| Code  | Message                                                                                                                                          | When                           | `data`                                    |
| ----- | ------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------ | ----------------------------------------- |
| `400` | `<Roofing or Scaffolding> gang setting not found. Save it before creating a gang`                                                                | Create                         |                                           |
| `400` | `Gang has more people than max members per gang allows`                                                                                          | Create                         | `{ totalMembers, maxMembersPerGang }`     |
| `400` | `Gang has fewer people than the understaffed threshold requires`                                                                                 | Create                         | `{ totalMembers, understaffedThreshold }` |
| `404` | `Company not found`                                                                                                                              | Create                         |                                           |
| `400` | `A gang with this code already exists for this gang type`                                                                                        | Create                         |                                           |
| `404` | `One or more users were not found`                                                                                                               | Create                         | `{ userIds }`                             |
| `400` | `Only <roofing or scaffolding> operatives can be in a <type> gang. Wrong role: <users>`                                                          | Create                         | `{ users }`                               |
| `400` | `All gang users must belong to this company. Other company: <users>`                                                                             | Create                         | `{ users }`                               |
| `400` | `All gang users must have an active account. Inactive: <users>`                                                                                  | Create                         | `{ users }`                               |
| `404` | `Gang not found`                                                                                                                                 | Details, update, cover, delete |                                           |
| `400` | `The <type> gang <gangCode> cannot be deleted because it is used (job visits: <n>, change history entries: <n>). Make the gang inactive instead` | Delete                         | `{ jobVisits, gangHistories }`            |
| `404` | `Member not found in this gang`                                                                                                                  | Member cover                   |                                           |
| `400` | `The member is already present, so there is no cover to remove`                                                                                  | Member cover                   |                                           |
| `400` | `A gang member cannot cover themselves. Choose someone else`                                                                                     | Member cover                   |                                           |
| `404` | `The selected cover person was not found. Choose another user`                                                                                   | Member cover                   |                                           |
| `400` | `<user> is already a leader, member or a cover in this gang. Choose someone outside the gang`                                                    | Member cover                   |                                           |
| `400` | `<user> cannot cover a member of a <type> gang. Choose one of the <type> operatives`                                                             | Member cover                   |                                           |
| `400` | `<user> does not belong to <company>. Choose someone from that company`                                                                          | Member cover                   |                                           |
| `400` | `<user> cannot cover because the account is inactive. Activate it or choose someone else`                                                        | Member cover                   |                                           |
| `400` | `<Roofing or Scaffolding> gang setting not found. Save it before changing the member cover`                                                      | Member cover                   |                                           |
| `400` | `A <type> gang with the code "<gangCode>" already exists. Choose another gang code`                                                              | Update                         |                                           |
| `400` | `The leader of the <type> gang <gangCode> is already present, so there is no cover to remove`                                                    | Leader cover                   |                                           |
| `400` | `<Roofing or Scaffolding> gang setting not found. Save it before changing the leader cover`                                                      | Leader cover                   |                                           |
| `400` | `The gang leader cannot cover themselves. Choose someone else`                                                                                   | Leader cover                   |                                           |
| `404` | `The selected cover person was not found. Choose another user`                                                                                   | Leader cover                   |                                           |
| `400` | `<user> is already a leader, member or a cover in this gang. Choose someone outside the gang`                                                    | Leader cover                   |                                           |
| `400` | `<user> cannot cover the leader of a <type> gang. Choose one of the <type> operatives`                                                           | Leader cover                   |                                           |
| `400` | `<user> does not belong to <company>. Choose someone from that company`                                                                          | Leader cover                   |                                           |
| `400` | `<user> cannot cover because the account is inactive. Activate it or choose someone else`                                                        | Leader cover                   |                                           |

### Rules

| Code  | Message                                                                                                                              | When                                        |
| ----- | ------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------- |
| `404` | `Priority rule not found`                                                                                                            | Details, update, delete                     |
| `400` | `The priority rule "<title>" cannot be deleted because <n> job(s) use it. Give those jobs another priority first` (`data: { jobs }`) | Priority rule delete                        |
| `404` | `Variation rule not found`                                                                                                           | Details, update, delete                     |
| `404` | `The selected roofing risk assessment was not found. Refresh the list and select it again`                                           | Roofing risk assessment update, delete      |
| `404` | `The selected roofing method statement was not found. Refresh the list and select it again`                                          | Roofing method statement update, delete     |
| `404` | `The selected scaffolding risk assessment was not found. Refresh the list and select it again`                                       | Scaffolding risk assessment update, delete  |
| `404` | `The selected scaffolding method statement was not found. Refresh the list and select it again`                                      | Scaffolding method statement update, delete |

### Reads made before an update

Some update controllers read the old record first, to describe the change in the audit log: company (name sent), SOR line (code, company or rate sent), variation rule (title or status sent), roofing risk assessment (every update), roofing method statement (every update), scaffolding risk assessment (every update), scaffolding method statement (every update) gang (every update), contract (every update), priority rule (every update) and user (details update). A missing record is then reported as `404 ... not found` by that read, **before** any other business rule of the update.

## 8. Error data shapes

| Error                      | `data`                                                                                              |
| -------------------------- | --------------------------------------------------------------------------------------------------- |
| Validation                 | `{ "errors": [{ "field": "email", "message": "..." }] }`                                            |
| Client companies not found | `{ "companyIds": ["673f443b2fcf79db12a34599"] }`                                                    |
| Contract SOR lines         | `{ "sorLineIds": ["673f443b2fcf79db12a34600"] }`                                                    |
| Gang setting threshold     | `{ "understaffedThreshold": 4, "maxMembersPerGang": 3 }`                                            |
| Gang size errors           | `{ "totalMembers": 4, "maxMembersPerGang": 3 }`                                                     |
| Gang users not found       | `{ "userIds": ["673f443b2fcf79db12a34700"] }`                                                       |
| Gang users not allowed     | `{ "users": [{ "id": "673f443b2fcf79db12a34700", "fullName": "Ali Khan", "employeeId": "4821" }] }` |
| Prisma `P2002`             | `{ "fields": "companies_registeredBusinessName_key" }`                                              |
| Prisma `P2014`             | `{ "relation": "ClientCompanyToCompany" }` or `{ "relation": null }`                                |
| Everything else            | `null`                                                                                              |

## 9. Database errors

### `P2002`: unique value already exists (400)

Converter: `handleUniqueConstraintError`. Unique fields are marked `@unique` in `schema.prisma` (company name and registration number, gang code within a gang type, a client and company link, the single gang setting of each type). Services check most of them first and give a clearer message, so this appears when two requests save the same value at the same moment.

```json
{
  "status": "fail",
  "message": "A record with this value already exists",
  "data": { "fields": "companies_registeredBusinessName_key" }
}
```

`err.meta.target` is the **index name** on MongoDB and an **array of field names** on PostgreSQL.

Some rules are checked only in a service, with no database index (user email, employee ID, the single wallboard user). Simultaneous requests are not caught by the database for these.

### `P2025`: record not found (404)

Converter: `handleRecordNotFoundError`. Happens when `update` or `delete` targets a missing record, e.g. updating a company or deleting a SOR line. The message is `<model name> not found` from `err.meta.modelName` (`Record not found` if absent), so it uses the Prisma model name (`SorLine`).

`findUnique` and `findFirst` do **not** throw: they return `null`, and the service throws its own 404.

### `P2014`: record is still in use (400)

Converter: `handleRelationViolationError`. Every relation sets `onDelete: Restrict`, and the datasource sets `relationMode = "prisma"` because MongoDB has no foreign keys, so Prisma refuses to delete a record that others still use.

This is level 1 of the two-level deletion guard. Level 2, the count check in the delete service, runs first and gives a clearer message. `P2014` therefore appears when a child is created between that check and the delete, or when the check does not cover a relation.

```json
{
  "status": "fail",
  "message": "This record is still used by other records and cannot be deleted",
  "data": { "relation": "ClientCompanyToCompany" }
}
```

### `P2023`: malformed id (400)

Converter: `handleInvalidIdError`. Message: `Invalid id format`. Ids are validated with Zod first, so this is a safety net.

### All other database errors (500)

Not mapped, so logged and returned as the generic 500. Examples: database unreachable, connection or transaction timeout, write conflict between transactions, and a wrongly written query (`PrismaClientValidationError`). There is no automatic retry in application code.

```json
{
  "status": "error",
  "message": "Something went wrong. Please try again later.",
  "data": null
}
```

The same response is used for every other unknown error, including programming bugs.

## 10. Errors that are caught and not returned

| Where                   | What is caught             | Result                                                                                                                       |
| ----------------------- | -------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `createAuditLogService` | Failed audit log write     | Logged as `AUDIT LOG NOT SAVED:` with actor, area and action. The request still succeeds                                     |
| `createUserService`     | Failed credentials email   | Logged as `Failed to send credentials email:`. `201` with `emailSent: false`. The request waits until the email attempt ends |
| `logoutService`         | Invalid refresh token      | Treated as already signed out                                                                                                |
| `originMiddleware`      | Unreadable `Referer`       | Treated as no origin → 403                                                                                                   |
| `server.ts` shutdown    | Failed database disconnect | Logged, the process still exits                                                                                              |

`verifyToken` and `protect` also use `try/catch`, but they return the error: `verifyToken` as a 401, and `protect` by passing it to `next()`.

Do not add other silent `catch` blocks. Catch an error only when the request must continue or when it needs a clearer response.

### Partly completed requests

An error response does not always mean nothing changed. The gang leader and member cover updates use a transaction across their writes, a client is created or updated with its company links in one nested write, and a client is deleted with its company links in one transaction. In the account status, hourly rate and inspector updates, the user is saved and then read again: if that read fails, the client receives an error although the change was saved, and no audit log is written.

## 11. Server logs

| Log                                            | Meaning                                                                          |
| ---------------------------------------------- | -------------------------------------------------------------------------------- |
| Request line (`morgan`)                        | Every request with its status. `dev` format in development, `combined` otherwise |
| `UNEXPECTED ERROR:`                            | An unknown error behind a 500, with the full error                               |
| `AUDIT LOG NOT SAVED:`                         | An action happened but was not recorded                                          |
| `Failed to send credentials email:`            | A user was created without receiving the email                                   |
| `UNCAUGHT EXCEPTION! Shutting down...`         | Process-level error                                                              |
| `UNHANDLED REJECTION! Shutting down...`        | Process-level error                                                              |
| `Failed to start server:`                      | The port could not be opened                                                     |
| `Failed to start the application:`             | Startup failed, usually the database connection                                  |
| `Error while disconnecting from the database:` | Shutdown problem                                                                 |

Logs go to the console only.

## 12. Errors outside requests

### Startup

1. Imports run first. `src/lib/env.ts` validates every environment variable and throws `Invalid environment variables:` with a list of all invalid ones. This happens before the handlers below are registered, so Node prints the error and exits. The Prisma CLI and the migration CLI load the same file, so they fail the same way.
2. The process handlers are registered.
3. `prisma.$connect()` runs.
4. The server starts listening.

| Situation                               | What happens                                      | Exit code |
| --------------------------------------- | ------------------------------------------------- | --------- |
| Invalid or missing environment variable | Startup stops with the list                       | 1         |
| Database unreachable at startup         | Logged, database disconnected                     | 1         |
| Port already in use                     | Logged by `server.on("error")`, exits immediately | 1         |

### While running

| Situation                                                | What happens                                                       | Exit code |
| -------------------------------------------------------- | ------------------------------------------------------------------ | --------- |
| `uncaughtException` (e.g. thrown inside a timer)         | Logged, exits **immediately** because the process state is unknown | 1         |
| `unhandledRejection`                                     | Logged, then graceful shutdown                                     | 1         |
| `SIGINT` (Ctrl+C) or `SIGTERM` (platform or Docker stop) | Graceful shutdown                                                  | 0         |
| Database lost after startup                              | Affected requests return 500, the server keeps running             | None      |

Graceful shutdown: stop accepting requests, let in-flight requests finish, disconnect from the database, exit. It has no time limit of its own, so a request that never finishes delays the exit until the platform stops the process.

The application does not restart itself. The hosting platform or a process manager must do that.

## 13. Adding or changing an error

### Writing the message

A person with no technical knowledge must be able to read the `message` alone and know exactly what went wrong and what to do next.

1. **Say what is wrong, exactly.** Point to the record, field or value that caused it. Avoid general messages such as `Invalid request` or `One or more users were not found` when the cause can be named.
2. **Name records the way the user knows them**: a person by full name and employee ID or email, a company by its business name, a contract by its reference, a SOR line by its code. Never leave the user with only an id. A record that does not exist has no name, so say which field or position of the request pointed to it.
3. **Say what to do** to fix it, e.g. `Activate the account or choose another operative`.
4. **Give the numbers** behind a limit, e.g. `A roofing gang can have at most 3 people, but 4 were selected. Remove 1`.
5. **Use plain words.** No internal names such as model, field or error code names (`understaffedThreshold`, `P2002`).
6. **Keep `data` for the frontend**: ids, names and counts in a structured form, beside the message and never instead of it.

| Unclear                                      | Clear                                                                                                           |
| -------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `All gang users must have an active account` | `Ali Khan (4821) cannot be added to a gang because the account is inactive. Activate it or choose someone else` |

Never reveal secrets or internal details to make a message clearer. Sign-in and token errors stay general on purpose, so that accounts and roles cannot be discovered (see [section 7](#7-business-errors-by-area)).

**An expected business error**

1. Throw `new AppError(status, message, data)` in the service.
2. Write the message as described above, without internal details. Put ids, names or counts in `data`.
3. Update the entity's guide in `docs/api-integration-guides/`, its types in `src/response-types/`, and the tables in this document.

**A new kind of library or database error** (e.g. Prisma `P2003` on PostgreSQL)

1. Add a converter function in `errorController.ts` next to the existing ones.
2. Add a branch in `globalErrorHandler` before the final `else`, always producing an `AppError` so the response shape stays the same.
3. Document it here.

**A validation message**

1. Set it in the schema in `src/validations/`.
2. Update the table in [section 6.6](#66-validation-errors-400).

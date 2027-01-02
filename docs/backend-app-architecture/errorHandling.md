# Error Handling

This document describes every way an error can happen in the application, how it is handled and what the client receives.

## 1. Files involved

| File                                                                                 | Role in error handling                                             |
| ------------------------------------------------------------------------------------ | ------------------------------------------------------------------ |
| [src/utils/appError.ts](../../src/utils/appError.ts)                                 | `AppError`, the class for expected (operational) errors            |
| [src/utils/catchAsync.ts](../../src/utils/catchAsync.ts)                             | Forwards errors from async controllers to the global error handler |
| [src/utils/sendResponse.ts](../../src/utils/sendResponse.ts)                         | The single response shape                                          |
| [src/controllers/errorController.ts](../../src/controllers/errorController.ts)       | The global error handler                                           |
| [src/app.ts](../../src/app.ts)                                                       | Middleware order, rate limit error, unknown route error            |
| [src/middlewares/originMiddleware.ts](../../src/middlewares/originMiddleware.ts)     | Rejects requests from other origins (403)                          |
| [src/middlewares/databaseMiddleware.ts](../../src/middlewares/databaseMiddleware.ts) | Database cannot be reached (503)                                   |
| [src/middlewares/validation.ts](../../src/middlewares/validation.ts)                 | Turns Zod failures into `AppError(400, ...)`                       |
| [src/middlewares/authMiddleware.ts](../../src/middlewares/authMiddleware.ts)         | Sign-in and inactive account errors (401)                          |
| [src/utils/authUtil.ts](../../src/utils/authUtil.ts)                                 | Turns every token failure into a 401                               |
| `src/services/*.ts`                                                                  | Business rule errors                                               |
| [src/lib/env.ts](../../src/lib/env.ts)                                               | Stops the startup on bad configuration                             |
| [src/server.ts](../../src/server.ts)                                                 | Startup failures                                                   |

## 2. Overview

- Code throws, or passes to `next()`, an `AppError` for every **expected** error: bad input, not found and so on.
- Every error raised during a request ends in one place, the global error handler.
- Known Mongoose, MongoDB and body parser errors are converted into `AppError`s there.
- Any **unknown** error is logged on the server and the client receives a generic 500. Stack traces and internal details are never sent.
- Errors outside requests (configuration, startup) are handled in `env.ts` and `server.ts`.

```
Request → middleware → controller → service → model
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

| Code  | Meaning                                                                             | Source                                             |
| ----- | ----------------------------------------------------------------------------------- | -------------------------------------------------- |
| `400` | Invalid input or a broken business rule                                             | Validation, services, Mongoose / MongoDB, bad JSON |
| `401` | Not signed in, wrong credentials, bad token, inactive session                       | `protect`, auth service                            |
| `403` | Origin or role not allowed, inactive account at sign-in, admin signup in production | Origin check, `restrictTo`, auth service           |
| `404` | Record or route not found                                                           | Services, catch-all route                          |
| `413` | Request body larger than 10kb                                                       | Body parser                                        |
| `429` | Too many requests                                                                   | Rate limiter                                       |
| `500` | Unexpected failure                                                                  | Anything not recognized                            |
| `503` | Database cannot be reached                                                          | Database connection check                          |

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
```

- Use it for every expected error, from any layer.
- Its `message` and `data` are sent to the client exactly as written, so they must never contain secrets or internal details.
- The global handler recognizes it with `instanceof AppError`. `isOperational` is set but not read.
- The handler does **not** log an `AppError`, even a 500 one. Only the request log line is written.
- Never use it for programming bugs. Let those throw normally so they are logged and returned as a 500.

### How an error reaches the handler

| Raised in                         | How it is forwarded                                     |
| --------------------------------- | ------------------------------------------------------- |
| Controller, or a service it calls | `throw` / rejected promise → `catchAsync` → `next(err)` |
| Middleware                        | `next(err)` (`validation`, rate limiter, catch-all)     |
| Body parser, router               | Passed to `next(err)` by Express itself                 |

Every controller is wrapped in `catchAsync`, so controllers contain no `try/catch`. Express 5 also forwards rejected promises by itself; the wrapper keeps the pattern explicit.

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
  } else if (err instanceof mongoose.Error.CastError) {
    error = handleCastError(err);
  } else if (err instanceof mongoose.Error.ValidationError) {
    error = handleValidationError(err);
  } else if ("code" in err && err.code === 11000) {
    error = handleDuplicateKeyError();
  } else if ("type" in err && err.type === "entity.parse.failed") {
    error = new AppError(400, "Invalid JSON in request body");
  } else if ("type" in err && err.type === "entity.too.large") {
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
- It must keep all **4 parameters** `(err, req, res, next)`. That is how Express recognizes an error handler.
- It does not check `res.headersSent`. Controllers send exactly one response, as their last step.

## 5. Order of checks

A request is checked in this order, and the **first** failure is the response.

| #   | Step                                          | Failure                                                                                             |
| --- | --------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| 1   | Request logging, security headers             | None                                                                                                |
| 2   | CORS                                          | Answers a preflight with `204`. It raises no error: a disallowed origin simply gets no CORS headers |
| 3   | Origin check (all paths except `GET /health`) | `403`                                                                                               |
| 4   | Rate limit (`/api` only)                      | `429`                                                                                               |
| 5   | JSON body parser                              | `400` or `413`                                                                                      |
| 6   | Cookie parser, input sanitizing               | None: unsafe keys are removed and HTML is escaped silently                                          |
| 7   | Database connection (`/api` only)             | `503`                                                                                               |
| 8   | Router: `protect`                             | `401`, or `500` if the account cannot be read                                                       |
| 9   | Router: `restrictTo`                          | `403`                                                                                               |
| 10  | Validation: `params`, then `body`; or `query` | `400`                                                                                               |
| 11  | ObjectId conversion (list routes)             | `500` only when a route is wired wrongly                                                            |
| 12  | Controller and service                        | Business rule and database errors                                                                   |
| 13  | No route matched                              | `404`                                                                                               |

What follows from this order:

- A request with bad JSON gets `400` before its `:id` is checked.
- A request with an invalid `:id` and an invalid body reports only the `:id` error.

## 6. Errors before the controller

### 6.1 Origin not allowed (403)

Where: `originMiddleware.ts`. The origin is read from the `Origin` header, or from `Referer` when `Origin` is missing. A missing, unreadable or unlisted value is rejected. The allowed list is `ALLOWED_ORIGINS`. `GET /health` is registered before this check in `app.ts`, so it is never rejected.

```json
{ "status": "fail", "message": "Request origin is not allowed", "data": null }
```

This response carries no CORS headers for a disallowed origin, so a browser shows a CORS error and the page cannot read the body. Tools such as Postman and `curl` must set the `Origin` header by hand.

### 6.2 Rate limit exceeded (429)

Where: `app.ts`. The limiter's `handler` calls `next(new AppError(429, ...))`.

- 500 requests per IP per 30 minutes on `/api` paths (`trust proxy` is 1, so the real client IP is used).
- Failed requests count too.
- The counter is kept in memory: it resets on restart and is separate for each server instance.
- The response has `RateLimit` and `RateLimit-Policy` headers.

```json
{
  "status": "fail",
  "message": "Too many requests from this IP, please try again in 30 minutes",
  "data": null
}
```

### 6.3 Body errors

Where: `express.json({ limit: "10kb" })` and `errorController.ts`.

| Case                                                    | Response                                                                                                    |
| ------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| Malformed JSON, or a bare value such as `5` or `"text"` | `400` `Invalid JSON in request body`                                                                        |
| Body larger than 10kb                                   | `413` `Request body is too large`                                                                           |
| No `Content-Type: application/json`                     | The body is ignored, then validation fails with `400`: `Invalid input: expected object, received undefined` |

### 6.4 Malformed URL (400)

A path parameter with broken percent-encoding (e.g. `/api/v1/users/%E0%A4%A`) raises a `URIError` in the router. The global error handler converts it:

```json
{
  "status": "fail",
  "message": "The URL contains invalid characters",
  "data": null
}
```

### 6.5 Authentication and roles (401, 403)

Where: `authMiddleware.ts` and `authUtil.ts`.

| Case                                                                          | Code  | Message                                             |
| ----------------------------------------------------------------------------- | ----- | --------------------------------------------------- |
| No `accessToken` cookie, or an empty one                                      | `401` | `You are not logged in. Please sign in to continue` |
| Token has a bad signature, is expired, or has a wrong payload or unknown role | `401` | `Invalid or expired access token`                   |
| Valid token, but the account is inactive or no longer exists                  | `401` | `This account is inactive`                          |
| `restrictTo` runs without a signed-in user                                    | `401` | `You are not logged in. Please sign in to continue` |
| The role is not allowed                                                       | `403` | `You do not have permission to perform this action` |

`verifyToken` converts **every** verification failure into the same 401, so the client cannot tell why a token was rejected. For an inactive account, `protect` also revokes the stored refresh token and clears both auth cookies.

### 6.6 Validation errors (400)

Where: `validation.ts`.

- Runs `schema.safeParse(req[source])` for `body`, `query` or `params`.
- Every Zod issue becomes `{ field, message }`. All issues of that source are returned together.
- `field` is the Zod path joined with dots (`email`, `address.street`). It is `""` for an error about the whole object: an unknown key, a whole-object `.refine()`, or a body that is not an object.
- Every schema is a strict object, so unknown fields are rejected.

```json
{
  "status": "fail",
  "message": "Validation failed",
  "data": {
    "errors": [
      { "field": "fullName", "message": "Full name is required" },
      { "field": "email", "message": "Please provide a valid email address" }
    ]
  }
}
```

**Which message appears.** A custom message belongs to one check. `z.string().trim().min(1, "Full name is required")` shows it for an empty string, but a **missing** or wrongly typed field shows Zod's default.

| Input                                       | Message                                              |
| ------------------------------------------- | ---------------------------------------------------- |
| Missing string                              | `Invalid input: expected string, received undefined` |
| Wrong type, e.g. `{ "$ne": null }` → object | `Invalid input: expected string, received object`    |
| Unknown field                               | `Unrecognized key: "role"`                           |
| Body is an array                            | `Invalid input: expected object, received array`     |

**Custom messages**

| Area                          | Messages                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| ----------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Audit logs                    | `Invalid actor user ID format`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| Auth                          | `Please provide a valid email address`, `Password must be at least 8 characters long` (admin signup), `Password is required`, `Employee ID must be 4 digits`, `PIN must be 4 digits`, `Access code is required`, `Gang code is required`, `Send exactly one of: email + password, employeeId + pin, gangCode + employeeId + pin, or accessCode. A roofingOperative signs in with gangCode + employeeId + pin`                                                                                                                                                                                                                            |
| Companies                     | `Registered business name is required`, `Registered business name cannot be empty`, `Please provide a valid email address`, `Full address is required`, `At least one field must be provided for update`, `Invalid company ID format`                                                                                                                                                                                                                                                                                                                                                                                                    |
| Clients                       | `Full name is required`, `Phone is required`, `Full address is required`, `Please provide a valid email address`, `Invalid company ID format`, `At least one company is required`, `Duplicate company IDs are not allowed`, `Invalid client ID format`, `Send at least one field to update`                                                                                                                                                                                                                                                                                                                                              |
| Users                         | `Full name cannot be empty`, `Please provide a valid email address`, `Invalid company ID format`, `Invalid user ID format`, `Effective date must be a date in YYYY-MM-DD format`, `Effective date cannot be in the past`, `Reason cannot be empty`, `isInspector can only be true`                                                                                                                                                                                                                                                                                                                                                       |
| Money (`hourlyRate`)          | `Rate must be greater than 0`, `Rate is too large`, `Rate can have at most 2 decimal places`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| Gang settings                 | `Max members per gang must be a whole number`, `Max members per gang must be at least 1`, `Understaffed threshold must be a whole number`, `Understaffed threshold must be at least 1`, `Understaffed threshold cannot be more than max members per gang`, `Send at least one field to update`                                                                                                                                                                                                                                                                                                                                           |
| Gangs                         | `Gang code is required`, `Gang code cannot be empty`, `Invalid company ID format`, `Invalid user ID format`, `Duplicate gang member IDs are not allowed`, `The gang leader cannot also be a gang member`, `At least one field must be provided for update`, `Invalid gang ID format`, `Invalid member ID format`, `Cover status must be present, covered or uncovered`, `Cover reason is required`, `Cover start date must be a date in YYYY-MM-DD format`, `Cover end date must be a date in YYYY-MM-DD format`, `Cover end date cannot be in the past. Choose today or a later date`, `Cover start date must be before cover end date` |
| Gang member change history    | `Invalid gang ID format`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| Jobs                          | `Title is required`, `Address is required`, `Connect reference cannot be empty`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| Priority rules                | `Title is required`, `Description is required`, `Target days must be at least 1`, `Target days is too large`, `Invalid priority rule ID format`, `At least one field must be provided for update`                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| Contracts                     | `Title is required`, `Reference is required`, `Description is required`, `Start date must be a date in YYYY-MM-DD format`, `End date must be a date in YYYY-MM-DD format`, `End date cannot be before start date`, `At least one SOR line is required`, `Duplicate SOR line IDs are not allowed`, `Invalid client ID format`, `Invalid company ID format`, `Invalid SOR line ID format`, `Invalid contract ID format`, `At least one field must be provided for update`                                                                                                                                                                  |
| Job visits                    | `Title is required`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| Job visit completion          | `Description is required`, `Description is too long`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| Job visit branded PDF         | `Key is required`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| Job visit time sheet approval | `Approved minutes must be a whole number`, `Approved minutes cannot be negative`, `Reason must be text`, `Reason cannot be empty`, `Reason cannot be longer than 2000 characters`                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| Job visit SOR lines           | `Invalid SOR line ID format`, `Select at least one SOR line`, `Too many SOR lines at once`, `Duplicate SOR line IDs are not allowed`, `Quantity must be a number`, `Quantity cannot be negative`, `Quantity is too large`                                                                                                                                                                                                                                                                                                                                                                                                                |
| Job visit variation           | `Images are required`, `Send at least one image`, `A maximum of 10 images can be requested at once`, `Content type must be image/jpeg or image/png`, `Title is required`, `Description is required`, `An image cannot be empty`, `A maximum of 10 images can be sent`, `Title cannot be empty`, `Description cannot be empty`, `At least one field must be provided for update`, `Invalid variation ID format`, `At least one rejection proof is required`, `Reason is required`, `Reason cannot be longer than 2000 characters`                                                                                                         |
| Job visit variation PDF       | `Key is required`, `Invalid variation ID format`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| Job visit variation approval  | `At least one approval proof is required`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| Job visit variation price     | `Total price is required`, `Total price must be a whole number of pence`, `Total price must be greater than 0`, `Total price is too large`, `Invalid variation ID format`                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| Job visit variation new visit | `Requires new visit must be true or false`, `Invalid variation ID format`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| Job visit variation list      | `Invalid job ID format`, `Invalid variation ID format`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| Job visit creation variation  | `Is variation visit must be true or false`, `Invalid variation ID format`, `Send variationId for a variation visit, and only for one`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| SOR lines                     | `Code is required`, `Description is required`, `Code cannot be empty`, `Description cannot be empty`, `Rate must be greater than 0`, `Rate is too large`, `Rate can have at most 2 decimal places`, `Invalid company ID format`, `Invalid SOR line ID format`, `At least one field must be provided for update`                                                                                                                                                                                                                                                                                                                          |
| Material categories           | `Title is required`, `Title cannot be empty`, `Description cannot be empty`, `Invalid material category ID format`, `At least one field must be provided for update`                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| Materials                     | `Title is required`, `Title cannot be empty`, `Description cannot be empty`, `Price must be greater than 0`, `Price is too large`, `Price can have at most 2 decimal places`, `Invalid material category ID format`, `At least one field must be provided for update`, `Invalid material ID format`                                                                                                                                                                                                                                                                                                                                      |
| Vans                          | `Registration number is required`, `Name is required`, `Name cannot be empty`, `Description cannot be empty`, `Invalid gang ID format`, `At least one field must be provided for update`, `Invalid van ID format`                                                                                                                                                                                                                                                                                                                                                                                                                        |
| Van stock                     | `Quantity must be greater than 0`, `Quantity cannot be negative`, `Quantity is too large`, `Quantity can have at most 3 decimal places`, `Note cannot be empty`, `A note is required for a correction`, `Invalid van ID format`, `Invalid material ID format`, `Invalid job visit ID format`, `Too many materials in one request`, `Each material can be listed only once`                                                                                                                                                                                                                                                               |
| Suppliers                     | `Name is required`, `Name cannot be empty`, `Contact name cannot be empty`, `Phone cannot be empty`, `Please provide a valid email address`, `Full address cannot be empty`, `VAT number cannot be empty`, `At least one material category is required`, `Duplicate material category IDs are not allowed`, `Invalid material category ID format`, `Payment term must be a whole number of days`, `Payment term cannot be negative`, `Payment term is too long`, `Description cannot be empty`, `At least one field must be provided for update`, `Invalid supplier ID format`                                                           |
| Variation rules               | `Title is required`, `Description is required`, `Title cannot be empty`, `Description cannot be empty`, `At least one field must be provided for update`, `Invalid variation rule ID format`                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| Roofing risk assessments      | `Hazard title is required`, `Hazard title cannot be empty`, `Question text is required`, `Question text cannot be empty`, `Help text cannot be empty`, `At least one field must be provided for update`, `Invalid roofing risk assessment ID format`                                                                                                                                                                                                                                                                                                                                                                                     |
| Roofing method statements     | `Step order must be a whole number`, `Step order must be at least 1`, `Step order cannot be more than 1000`, `Title is required`, `Title cannot be empty`, `Description cannot be empty`, `At least one field must be provided for update`, `Invalid roofing method statement ID format`                                                                                                                                                                                                                                                                                                                                                 |
| Scaffolding risk assessments  | `Select at least one activity type`, `Duplicate activity types are not allowed`, `Hazard title is required`, `Hazard title cannot be empty`, `Question text is required`, `Question text cannot be empty`, `Help text cannot be empty`, `At least one field must be provided for update`, `Invalid scaffolding risk assessment ID format`                                                                                                                                                                                                                                                                                                |
| Scaffolding method statements | `Step order must be a whole number`, `Step order must be at least 1`, `Step order cannot be more than 1000`, `Title is required`, `Title cannot be empty`, `Description cannot be empty`, `At least one field must be provided for update`, `Invalid scaffolding method statement ID format`                                                                                                                                                                                                                                                                                                                                             |

### 6.7 ObjectId conversion (500)

Where: `mongoObjectIdMiddleware.ts`. These mean a route is wired wrongly, so they are plain `Error`s: logged, and returned as a 500.

- `MongoDB ObjectId query middleware must run after query validation`
- `Validated query field "<field>" must be an ObjectId string before conversion`

### 6.8 Unknown routes (404)

Where: `app.ts`, after all routers.

```json
{
  "status": "fail",
  "message": "Cannot find GET /api/v1/nope on this server",
  "data": null
}
```

An unknown path under `/api` passes the database connection check (6.9) first.

### 6.9 Database unavailable (503)

Where: `databaseMiddleware.ts`, on `/api` paths, after input sanitizing and before the routers. `connectDB()` rejected: the database could not be reached (wrong `DATABASE_URL`, the host's IP not allowed by the database, or the database down). The full error is logged as `DATABASE CONNECTION FAILED:` and the failed attempt is forgotten, so the next request tries again.

```json
{
  "status": "error",
  "message": "The service is temporarily unavailable. Please try again in a few minutes.",
  "data": null
}
```

## 7. Business errors by area

All are `AppError`s thrown by services. `data` is `null` unless a table gives it.

### Auth

| Code  | Message                                                                                                      | When                                                                                                                             |
| ----- | ------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------- |
| `403` | `Administrator signup is disabled in production`                                                             | Admin signup (route disabled for now), when `NODE_ENV` is `production`                                                           |
| `400` | `A user with this email already exists`                                                                      | Admin signup                                                                                                                     |
| `401` | `Invalid email or password`                                                                                  | Office sign-in: unknown email, wrong password or wrong role                                                                      |
| `401` | `Invalid employee ID or PIN`                                                                                 | Field sign-in: unknown employee ID, wrong PIN or wrong role                                                                      |
| `401` | `Invalid gang code, leader ID or PIN`                                                                        | Roofing tablet sign-in: unknown or inactive gang, user not the gang's leader or cover, inactive account, unknown ID or wrong PIN |
| `401` | `Invalid access code`                                                                                        | Wallboard sign-in: wrong code, wrong role or no wallboard user                                                                   |
| `403` | `This account is inactive`                                                                                   | Sign-in: correct credentials, inactive account                                                                                   |
| `401` | `Refresh token is missing`                                                                                   | Rotate: no refresh token cookie                                                                                                  |
| `401` | `Invalid or expired refresh token`                                                                           | Rotate: bad or expired token, user missing or inactive, token already replaced, or a concurrent request                          |
| `400` | `Unsupported sign-in method`                                                                                 | Safety net, not reachable after validation                                                                                       |
| `403` | `You cannot delete your own account`                                                                         | Delete                                                                                                                           |
| `400` | `The company of this user cannot be changed because they are the leader, a member or a cover in <n> gang(s)` | Update, `data.gangs`                                                                                                             |
| `400` | `<user> cannot be deleted because gangs or history records use this user. Make the account inactive instead` | Delete, `data: { gangs, gangHistories, jobHistories, jobVisitHistories, auditLogs, rateChanges }`                                |
| `404` | `User not found`                                                                                             | Details, updates and delete                                                                                                      |

- Sign-in gives the same message for an unknown user, a wrong secret and a wrong role, so accounts and their roles cannot be discovered.
- Presenting an already replaced refresh token also **revokes** the stored token, so the session must sign in again.
- Logout returns `200` and clears the cookies even with a missing, invalid or old token: `logoutService` catches an invalid token on purpose and treats it as already signed out.

### Users

| Code  | Message                                                     | When                                                     |
| ----- | ----------------------------------------------------------- | -------------------------------------------------------- |
| `400` | `Hourly rate is not allowed for this role`                  | Create or rate update for a non-field role               |
| `400` | `Effective date and reason require an hourly rate`          | Create                                                   |
| `400` | `The user already has this hourly rate`                     | Rate update                                              |
| `409` | `The user was changed by another request. Please try again` | Rate update, when the user changed after it was read     |
| `400` | `Company is not allowed for this role`                      | Create                                                   |
| `400` | `Company is required for this role`                         | Create                                                   |
| `404` | `Company not found`                                         | Create                                                   |
| `400` | `Full name is required for this role`                       | Create office or field user                              |
| `400` | `Email is required for this role`                           | Create office user                                       |
| `400` | `A user with this email already exists`                     | Create office user                                       |
| `400` | `Email is not allowed for this role`                        | Create field user                                        |
| `400` | `Full name and email are not allowed for this role`         | Create wallboard                                         |
| `400` | `A wallboard user already exists`                           | Create wallboard                                         |
| `500` | `Could not generate a unique employee ID`                   | Create field user, after 20 attempts (`status: "error"`) |
| `400` | `Unsupported role`                                          | Safety net, not reachable after validation               |
| `403` | `You cannot change your own account status`                 | Account status update                                    |
| `400` | `Only a scaffolding operative can be made an inspector`     | Inspector update                                         |
| `404` | `User not found`                                            | Details and updates                                      |
| `404` | `Wallboard user not found`                                  | Wallboard access code change, no wallboard user exists   |

Creating a user checks in this order: hourly rate, company, then the role's own fields. The unique indexes on email, employee ID and the wallboard role also block a duplicate created by two requests at the same moment (`400` `A record with this value already exists`).

### Clients

`<name>` is the client's full name.

| Code  | Message                                                                                                                                   | When                                                                   | `data`                |
| ----- | ----------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- | --------------------- |
| `400` | `<name> is a business client, so a registered business name is required. Add it and try again`                                            | Create, update                                                         |                       |
| `400` | `<name> is an individual client, so business details are not allowed. Remove the registered business name, company number and VAT number` | Create, update                                                         |                       |
| `400` | `<name> came from a platform, so both the platform name and the platform reference are required. Add them and try again`                  | Create, update                                                         |                       |
| `400` | `<name> is a private client, so a platform name and reference are not allowed. Remove them or set the source type to platform`            | Create, update                                                         |                       |
| `404` | `One or more of the selected companies were not found. Refresh the company list and select them again`                                    | Create, update (added companies only)                                  | `{ companyIds }`      |
| `404` | `The selected client was not found. Refresh the client list and select it again`                                                          | Details, update, status update, delete                                 |                       |
| `400` | `A company cannot be removed from <name> because it has <n> job(s) and <n> contract(s) with them. Keep the company on the client`         | Update, when a company with jobs or contracts of the client is removed | `{ jobs, contracts }` |
| `400` | `<name> cannot be deleted because they have <n> job(s) and <n> contract(s). Make the client inactive instead`                             | Delete                                                                 | `{ jobs, contracts }` |
| `409` | `The client was changed by another request. Please try again`                                                                             | Update, status update, when the client changed after it was read       |                       |

The business and platform rules depend on the values the client has **after** the update, so the update reads the client first and checks the merged values: switching a business to an individual drops its stored business details, and switching an individual to a business needs a registered business name in the same request. The update is saved only if the client's `updatedAt` is still the one that was read, otherwise `409`.

The delete and the company-removal checks count contracts (`ContractModel`) and jobs (`JobModel`) by `clientId` and `companyId`.

### Companies

| Code  | Message                                                                                                                                                                                                                                            | When                    |
| ----- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------- |
| `400` | `A <type> company already exists. Only one <type> company is allowed` (`<type>` is `roofing` or `scaffolding`)                                                                                                                                     | Create, update          |
| `400` | `Only two companies are allowed: one roofing company and one scaffolding company`                                                                                                                                                                  | Create                  |
| `400` | `A company with this registered business name already exists`                                                                                                                                                                                      | Create, update          |
| `400` | `A company with this company registration number already exists`                                                                                                                                                                                   | Create, update          |
| `404` | `Company not found`                                                                                                                                                                                                                                | Details, update, delete |
| `400` | `<company> cannot be made inactive because it has <n> active contract(s), <n> unfinished job(s) and <n> active gang(s). Complete or deactivate them first`, with `data: { activeContracts, unfinishedJobs, activeGangs }`                          | Update                  |
| `400` | `<company> cannot be deleted because other records use it (users: <n>, clients: <n>, SOR lines: <n>, contracts: <n>, jobs: <n>, gangs: <n>). Make the company inactive instead`, with `data: { users, clients, sorLines, contracts, jobs, gangs }` | Delete                  |

An update that sends `registeredBusinessName` reads the company first, to record the old name in the audit log, so a missing company is reported by that read before the uniqueness checks. An update that sends `type` or `status: "inactive"` also reads the company first. The unique partial index on `type` blocks a second company of a type created by two requests at the same moment (`400` `A record with this value already exists`).

### Gang settings

The roofing and scaffolding gang settings have the same rules. `<Roofing or Scaffolding>` is the setting's type.

| Code  | Message                                                                                      | When                                               | `data`                                         |
| ----- | -------------------------------------------------------------------------------------------- | -------------------------------------------------- | ---------------------------------------------- |
| `404` | `<Roofing or Scaffolding> gang setting not found`                                            | Update                                             |                                                |
| `400` | `Understaffed threshold cannot be more than max members per gang`                            | Update                                             | `{ understaffedThreshold, maxMembersPerGang }` |
| `409` | `The <roofing or scaffolding> gang setting was changed by another request. Please try again` | Update, when the setting changed after it was read |                                                |

When an update sends only one of the two fields, the service compares it with the saved value of the other, so this `400` comes from the service and carries both values. When both are sent, the validation rejects them first. The update is saved only if the setting's `updatedAt` is still the one that was read, so two updates at the same moment cannot together leave the threshold above the max. Create saves with an atomic upsert on the unique `singletonKey`, so it never fails because a setting already exists: it replaces the values.

### Gangs

`<type>` is `roofing` or `scaffolding`; `<Type>` is the same with a capital letter. `<user>` names a user as `Full Name (email or employee ID)`.

| Code  | Message                                                                                                                                                                | When                                                                                                                                                      | `data`                                         |
| ----- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------- |
| `400` | `<Type> gang setting not found. Save it before creating a gang`                                                                                                        | Create                                                                                                                                                    |                                                |
| `400` | `Gang has more people than max members per gang allows`                                                                                                                | Create                                                                                                                                                    | `{ totalMembers, maxMembersPerGang }`          |
| `400` | `Gang has fewer people than the understaffed threshold requires`                                                                                                       | Create                                                                                                                                                    | `{ totalMembers, understaffedThreshold }`      |
| `404` | `Company not found`                                                                                                                                                    | Create                                                                                                                                                    |                                                |
| `400` | `A gang with this code already exists for this gang type`                                                                                                              | Create                                                                                                                                                    |                                                |
| `404` | `One or more users were not found`                                                                                                                                     | Create                                                                                                                                                    | `{ userIds }`                                  |
| `400` | `Only <type> operatives can be in a <type> gang. Wrong role: <users>`                                                                                                  | Create                                                                                                                                                    | `{ users }`                                    |
| `400` | `All gang users must belong to this company. Other company: <users>`                                                                                                   | Create                                                                                                                                                    | `{ users }`                                    |
| `400` | `All gang users must have an active account. Inactive: <users>`                                                                                                        | Create                                                                                                                                                    | `{ users }`                                    |
| `404` | `Gang not found`                                                                                                                                                       | Details, update, leader cover, member cover, delete                                                                                                       |                                                |
| `403` | `You do not have permission to work on <type> gangs` (`<type>` is `roofing` or `scaffolding`)                                                                          | A `roofingPlanner` works on a scaffolding gang: create with `type: "scaffolding"`, list with `type=scaffolding`, or details, update, cover, delete of one |                                                |
| `403` | `Only the leader of this gang can change the cover of its members`                                                                                                     | A `roofingOperative` changes a member cover in a gang they do not lead                                                                                    |                                                |
| `400` | `A <type> gang with the code "<gangCode>" already exists. Choose another gang code`                                                                                    | Update                                                                                                                                                    |                                                |
| `400` | `The leader of the <type> gang <gangCode> is already present, so there is no cover to remove`                                                                          | Leader cover                                                                                                                                              |                                                |
| `400` | `The gang leader cannot cover themselves. Choose someone else`                                                                                                         | Leader cover                                                                                                                                              |                                                |
| `400` | `The <type> gang <gangCode> cannot be deleted because it is used (job assignments: <n>, job visits: <n>, change history entries: <n>). Make the gang inactive instead` | Delete                                                                                                                                                    | `{ jobAssignments, jobVisits, gangHistories }` |
| `400` | `The roofing gang <gangCode> cannot be deleted because the van <name> is assigned to it. Remove the gang from the van first`                                           | Delete                                                                                                                                                    |                                                |
| `404` | `Member not found in this gang`                                                                                                                                        | Member cover                                                                                                                                              |                                                |
| `400` | `The member is already present, so there is no cover to remove`                                                                                                        | Member cover                                                                                                                                              |                                                |
| `400` | `A gang member cannot cover themselves. Choose someone else`                                                                                                           | Member cover                                                                                                                                              |                                                |
| `404` | `The selected cover person was not found. Choose another user`                                                                                                         | Leader and member cover                                                                                                                                   |                                                |
| `400` | `<user> is already a leader, member or a cover in this gang. Choose someone outside the gang`                                                                          | Leader and member cover                                                                                                                                   |                                                |
| `400` | `<user> cannot cover the leader of a <type> gang. Choose one of the <type> operatives`                                                                                 | Leader cover                                                                                                                                              |                                                |
| `400` | `<user> cannot cover a member of a <type> gang. Choose one of the <type> operatives`                                                                                   | Member cover                                                                                                                                              |                                                |
| `400` | `<user> does not belong to <company>. Choose someone from that company`                                                                                                | Leader and member cover                                                                                                                                   |                                                |
| `400` | `<user> cannot cover because the account is inactive. Activate it or choose someone else`                                                                              | Leader and member cover                                                                                                                                   |                                                |
| `400` | `<Type> gang setting not found. Save it before changing the leader cover`                                                                                              | Leader cover                                                                                                                                              |                                                |
| `400` | `<Type> gang setting not found. Save it before changing the member cover`                                                                                              | Member cover                                                                                                                                              |                                                |
| `409` | `The gang was changed by another request. Please try again`                                                                                                            | Leader and member cover, when the gang changed after it was read                                                                                          |                                                |

Create checks in this order: gang setting, size, company, gang code, then the users (missing, role, company, active). The unique index on `type` and `gangCode` also blocks a duplicate created by two requests at the same moment (`400` `A record with this value already exists`).

A cover change saves the gang and its change history in one transaction, so either both are saved or neither. The gang is saved only if its `updatedAt` is still the one that was read; otherwise the transaction is rolled back and the request gets the `409`.

The update reads the gang first, to record the old code and status in the audit log, so a missing gang is reported by that read before the code check.

### Gang member change history

| Code  | Message          | When |
| ----- | ---------------- | ---- |
| `404` | `Gang not found` | List |

An existing gang with no changes yet returns an empty list.

### Priority rules

| Status | Message                                                                                                                                       | Where                   |
| ------ | --------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------- |
| `404`  | `Priority rule not found`                                                                                                                     | Details, update, delete |
| `400`  | `The priority rule "<title>" cannot be deleted because <n> job(s) use it. Give those jobs another priority first`, with `data: { jobs: <n> }` | Delete                  |

### Contracts

| Status | Message                                                                                                             | Where                          |
| ------ | ------------------------------------------------------------------------------------------------------------------- | ------------------------------ |
| `404`  | `The selected company was not found. Refresh the company list and select it again`                                  | Create                         |
| `404`  | `The selected client was not found. Refresh the client list and select it again`                                    | Create                         |
| `400`  | `<client> is a private client, so a contract cannot be created. Only platform clients can have contracts`           | Create                         |
| `400`  | `<client> is not linked to <company>, so a contract cannot be created. Add the company to the client and try again` | Create                         |
| `400`  | `A contract with the reference <reference> already exists. Use a different reference`                               | Create                         |
| `404`  | `One or more of the selected SOR lines were not found. Refresh the SOR line list and select them again`             | Create, with `data.sorLineIds` |
| `400`  | `The SOR lines <codes> do not belong to <company>. Select only SOR lines of that company`                           | Create, with `data.sorLineIds` |
| `404`  | `The selected contract was not found. Refresh the contract list and select it again`                                | Details                        |
| `409`  | `A contract code could not be generated. Please try again`                                                          | Create                         |

Update and delete:

| Status | Message                                                                                                                     | Where                          |
| ------ | --------------------------------------------------------------------------------------------------------------------------- | ------------------------------ |
| `404`  | `The selected contract was not found. Refresh the contract list and select it again`                                        | Update, delete                 |
| `400`  | `Contract <reference> cannot be changed because it has <n> job(s). Create a new contract instead`                           | Update, `data.jobs`            |
| `400`  | `<client> is a private client, so the contract cannot be moved to them. Only platform clients can have contracts`           | Update (a newly chosen client) |
| `400`  | `<client> is not linked to <company>, so the contract cannot be moved to them. Add the company to the client and try again` | Update                         |
| `400`  | `End date cannot be before start date. Change one of the dates and try again`                                               | Update                         |
| `409`  | `The contract was changed by another request. Please try again`                                                             | Update                         |
| `400`  | `Contract <reference> cannot be deleted because it has <n> job(s)`                                                          | Delete, `data.jobs`            |

### SOR lines

| Status | Message                                                                                                                                 | Where          |
| ------ | --------------------------------------------------------------------------------------------------------------------------------------- | -------------- |
| `404`  | `SOR line not found`                                                                                                                    | Update, delete |
| `404`  | `Company not found`                                                                                                                     | Create, update |
| `400`  | `<code> cannot be deleted because it is used on <n> contract(s). Set the SOR line to inactive instead`, with `data: { contracts: <n> }` | Delete         |

### Material categories

| Status | Message                                                                                                                                                                      | Where                   |
| ------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------- |
| `404`  | `Material category not found`                                                                                                                                                | Details, update, delete |
| `400`  | `A material category with this title already exists`                                                                                                                         | Create, update          |
| `400`  | `<title> cannot be deleted because it is used by <n> material(s) and <n> supplier(s). Set the category to inactive instead`, with `data: { materials: <n>, suppliers: <n> }` | Delete                  |

### Vans

| Status | Message                                                                                     | Where                   |
| ------ | ------------------------------------------------------------------------------------------- | ----------------------- |
| `404`  | `Van not found`                                                                             | Details, update, delete |
| `404`  | `Gang not found`                                                                            | Create, update          |
| `400`  | `A van with this registration number already exists`                                        | Create, update          |
| `400`  | `A van with this name already exists`                                                       | Create, update          |
| `400`  | `A van can only be assigned to a roofing gang`                                              | Create, update          |
| `400`  | `This gang already has the van <name>. Remove it from that van first`                       | Create, update          |
| `400`  | `The van <name> cannot be deleted because it has stock history. Set it to inactive instead` | Delete                  |

### Van stock

| Status | Message                                                                                                                               | Where                   |
| ------ | ------------------------------------------------------------------------------------------------------------------------------------- | ----------------------- |
| `403`  | `Only the leader of a gang can view its van stock`                                                                                    | List, roofing operative |
| `403`  | `You can only view the stock of your own gang's van`                                                                                  | List, roofing operative |
| `404`  | `Van not found`                                                                                                                       | Restock, correct        |
| `404`  | `Material not found`                                                                                                                  | Restock, correct        |
| `409`  | `The van stock was changed by another request. Please try again`                                                                      | Restock, correct        |
| `403`  | `Only the leader of this visit's gang can record the material used`                                                                   | Record usage            |
| `400`  | `Material can only be recorded while the visit is ongoing`                                                                            | Record usage            |
| `400`  | `At least one material is required`, for an empty list while the visit has no material                                                | Record usage            |
| `409`  | `The job visit was changed by another request. Please try again`                                                                      | Record usage            |
| `400`  | `This van is not assigned to the gang of this visit`                                                                                  | Record usage            |
| `404`  | `Van not found`                                                                                                                       | Record usage            |
| `404`  | `The selected job visit was not found. Refresh the visit list and select it again`                                                    | Record usage            |
| `404`  | `One or more of the selected materials were not found. Refresh the material list and select them again`, with `data: { materialIds }` | Record usage            |
| `409`  | `The van stock was changed by another request. Please try again`                                                                      | Record usage            |

A restock, correction or usage record saves the counts and their stock movements in one transaction, so either all are saved or none.

### Materials

| Status | Message                                                                                  | Where                   |
| ------ | ---------------------------------------------------------------------------------------- | ----------------------- |
| `404`  | `Material not found`                                                                     | Details, update, delete |
| `404`  | `Material category not found`                                                            | Create, update          |
| `400`  | `A material with this title already exists in this category`                             | Create, update          |
| `400`  | `<title> cannot be deleted because it has van stock history. Set it to inactive instead` | Delete                  |
| `400`  | `The unit of <title> cannot be changed because van stock has been recorded for it`       | Update                  |

### Suppliers

| Status | Message                                                                                                                                         | Where                   |
| ------ | ----------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------- |
| `404`  | `Supplier not found`                                                                                                                            | Details, update, delete |
| `400`  | `A supplier with this name already exists`                                                                                                      | Create, update          |
| `404`  | `One or more of the selected material categories were not found. Refresh the category list and select them again`, with `data: { categoryIds }` | Create, update          |

### Variation rules

| Code  | Message                    | When                          |
| ----- | -------------------------- | ----------------------------- |
| `404` | `Variation rule not found` | Update, status update, delete |

An update that sends `title` or `status`, and every status update, reads the rule first to record the old values in the audit log, so a missing rule is reported by that read.

### Roofing risk assessments

| Code  | Message                                                                                                                                | When           |
| ----- | -------------------------------------------------------------------------------------------------------------------------------------- | -------------- |
| `400` | `This roofing risk assessment cannot be deleted because <n> job visit(s) use it. Make it inactive instead`, with `data: { jobVisits }` | Delete         |
| `404` | `The selected roofing risk assessment was not found. Refresh the list and select it again`                                             | Update, delete |

Every update reads the check first to record the old hazard title and status in the audit log, so a missing check is reported by that read.

### Roofing method statements

| Code  | Message                                                                                                                                 | When           |
| ----- | --------------------------------------------------------------------------------------------------------------------------------------- | -------------- |
| `400` | `This roofing method statement cannot be deleted because <n> job visit(s) use it. Make it inactive instead`, with `data: { jobVisits }` | Delete         |
| `404` | `The selected roofing method statement was not found. Refresh the list and select it again`                                             | Update, delete |

Every update reads the step first to record the old title, step order and status in the audit log, so a missing step is reported by that read.

### Scaffolding risk assessments

| Code  | Message                                                                                                                                    | When           |
| ----- | ------------------------------------------------------------------------------------------------------------------------------------------ | -------------- |
| `400` | `This scaffolding risk assessment cannot be deleted because <n> job visit(s) use it. Make it inactive instead`, with `data: { jobVisits }` | Delete         |
| `404` | `The selected scaffolding risk assessment was not found. Refresh the list and select it again`                                             | Update, delete |

Every update reads the check first to record the old hazard title and status in the audit log, so a missing check is reported by that read.

### Scaffolding method statements

| Code  | Message                                                                                                                                     | When           |
| ----- | ------------------------------------------------------------------------------------------------------------------------------------------- | -------------- |
| `400` | `This scaffolding method statement cannot be deleted because <n> job visit(s) use it. Make it inactive instead`, with `data: { jobVisits }` | Delete         |
| `404` | `The selected scaffolding method statement was not found. Refresh the list and select it again`                                             | Update, delete |

Every update reads the step first to record the old activity type, title, step order and status in the audit log, so a missing step is reported by that read.

### Jobs

| Code  | Message                                                                                                                    | When                                                           | `data`                             |
| ----- | -------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------- | ---------------------------------- |
| `409` | `A job code could not be generated. Please try again`                                                                      | Create                                                         |                                    |
| `404` | `The selected job was not found. Refresh the job list and select it again`                                                 | Read, update, delete, assign, move, unassign                   |                                    |
| `404` | `The selected company was not found. Refresh the company list and select it again`                                         | Create, update                                                 |                                    |
| `400` | `<company> is inactive, so a job cannot be <created\|updated> for it. Activate the company and try again`                  | Create, update (a newly chosen company)                        |                                    |
| `404` | `The selected client was not found. Refresh the client list and select it again`                                           | Create, update                                                 |                                    |
| `400` | `<client> is inactive, so a job cannot be <created\|updated> for them. Activate the client and try again`                  | Create, update (a newly chosen client)                         |                                    |
| `400` | `<client> is not linked to <company>, so a job cannot be <created\|updated>. Add the company to the client and try again`  | Create, update                                                 |                                    |
| `404` | `The selected priority rule was not found. Refresh the priority list and select it again`                                  | Create, update                                                 |                                    |
| `404` | `The selected contract was not found. Refresh the contract list and select it again`                                       | Create, update                                                 |                                    |
| `400` | `Contract <reference> is not for this client and company. Select one of their contracts`                                   | Create, update                                                 |                                    |
| `400` | `Contract <reference> is inactive, so a job cannot be <created\|updated> under it. Activate it or select another contract` | Create, update (a newly chosen contract)                       |                                    |
| `400` | The Connect or private rules that the updated job breaks, joined with `. `                                                 | Update                                                         | `{ errors: [{ field, message }] }` |
| `400` | `Give a reason for changing the priority or a due date`                                                                    | Update                                                         |                                    |
| `400` | `The job type, company and contract of this job cannot be changed because it has <n> visit(s). Create a new job instead`   | Update                                                         | `{ jobVisits }`                    |
| `400` | `The job type and company cannot change while the job is assigned to a gang`                                               | Update                                                         |                                    |
| `400` | `This job is already assigned to a gang. To use another gang, move the job to it instead`                                  | Assign                                                         |                                    |
| `400` | `This job is not assigned to a gang. Assign a gang to it first`                                                            | Move                                                           |                                    |
| `400` | `Only allocated jobs can be moved to another gang`                                                                         | Move                                                           |                                    |
| `400` | `This job cannot be moved to another gang because it has <n> visit(s)`                                                     | Move                                                           | `{ jobVisits }`                    |
| `400` | `The job is already assigned to gang <gangCode>. Select another gang`                                                      | Move                                                           |                                    |
| `400` | `This job is not assigned to a gang`                                                                                       | Unassign                                                       |                                    |
| `400` | `Only allocated jobs can be taken off their gang`                                                                          | Unassign                                                       |                                    |
| `400` | `This job cannot be taken off its gang because it has <n> visit(s)`                                                        | Unassign                                                       | `{ jobVisits }`                    |
| `403` | `You can only view the job overview of your own gang`                                                                      | Gang stats overview, a roofing operative asks for another gang |                                    |
| `404` | `The selected gang was not found. Refresh the gang list and select it again`                                               | Gang stats overview                                            |                                    |
| `400` | `Only new jobs can be assigned to a gang`                                                                                  | Assign                                                         |                                    |
| `404` | `The selected gang was not found. Refresh the gang list and select it again`                                               | Assign, move                                                   |                                    |
| `400` | `Gang <gangCode> is inactive and cannot be assigned to a job`                                                              | Assign, move                                                   |                                    |
| `400` | `A <gang type> gang cannot be assigned to a <job type> job`                                                                | Assign, move                                                   |                                    |
| `400` | `The selected gang does not belong to the job's company`                                                                   | Assign, move                                                   |                                    |
| `400` | `This job cannot be deleted because it is used (visits: <n>, gang assignments: <n>)`                                       | Delete                                                         | `{ jobVisits, jobAssignments }`    |
| `409` | `The job was changed by another request. Please try again`                                                                 | Update, delete, assign, move, unassign                         |                                    |

The Connect and private rules are first checked by the create validation (`400 Validation failed`, one error per field). An update can send only some fields, so the service checks them again on the job as it will be and returns their messages in the same `data.errors` shape.

Update, delete, assign, move and unassign write in one transaction, and only if the job's `updatedAt` is still the one that was read; otherwise the transaction is rolled back and the request gets the `409`. Assign saves only while the job still has no gang (`gangId: null`), so a job cannot be assigned twice. Move and unassign save only while the job is still `allocated` with a gang.

Job visits have no model yet, so the visit counts read the `jobVisits` collection directly.

### Job visits

| Code  | Message                                                                                                                                                                                      | When                                                                                                                                                                                                                                                                                      |
| ----- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `400` | `A <current status> visit cannot be <new status>`                                                                                                                                            | Cancel or postpone a visit                                                                                                                                                                                                                                                                |                  |
| `400` | `A visit with a running or paused timer cannot be <new status>. Ask the gang leader to complete it instead`                                                                                  | Cancel or postpone a visit                                                                                                                                                                                                                                                                |                  |
| `400` | `Only a postponed visit can be planned again`                                                                                                                                                | Plan a postponed visit again                                                                                                                                                                                                                                                              |                  |
| `400` | `A visit that was already worked on cannot be planned again. Create a new visit instead`                                                                                                     | Plan a postponed visit again                                                                                                                                                                                                                                                              |                  |
| `400` | `The new visit date must be after the current visit date (<YYYY-MM-DD>)`                                                                                                                     | Plan a postponed visit again                                                                                                                                                                                                                                                              |                  |
| `400` | `A visit cannot be moved to the past. Select today or a future date`                                                                                                                         | Plan a postponed visit again                                                                                                                                                                                                                                                              |                  |
| `400` | `The job is no longer allocated to the gang of this visit. Create a new visit instead`                                                                                                       | Plan a postponed visit again                                                                                                                                                                                                                                                              |                  |
| `400` | `Gang <code> is inactive and cannot take a visit. Make the gang active first`                                                                                                                | Plan a postponed visit again                                                                                                                                                                                                                                                              |                  |
| `403` | `Only the leader of this gang can complete its visits`                                                                                                                                       | Complete a visit                                                                                                                                                                                                                                                                          |                  |
| `400` | `Only an ongoing visit can be completed. Start the timer of a planned visit first`                                                                                                           | Complete a visit                                                                                                                                                                                                                                                                          |                  |
| `400` | `The visit cannot be completed until every risk assessment question is answered`                                                                                                             | Complete a visit                                                                                                                                                                                                                                                                          |                  |
| `400` | `The visit cannot be completed until at least one before photo is added`                                                                                                                     | Complete a visit                                                                                                                                                                                                                                                                          |                  |
| `400` | `The visit cannot be completed until at least one after photo is added`                                                                                                                      | Complete a visit                                                                                                                                                                                                                                                                          |                  |
| `400` | `The visit cannot be completed until the summary is added`                                                                                                                                   | Complete a visit                                                                                                                                                                                                                                                                          |                  |
| `400` | `The visit cannot be completed until the material used is recorded`                                                                                                                          | Complete a visit with the outcome `completed`                                                                                                                                                                                                                                             |                  |
| `400` | `The visit cannot be completed until the quantity of at least one SOR line is recorded`                                                                                                      | Complete a visit of a contract job with the outcome `completed`                                                                                                                                                                                                                           |                  |
| `403` | `Only the leader of this gang can add SOR lines to its visits`                                                                                                                               | Add extra SOR lines                                                                                                                                                                                                                                                                       |                  |
| `400` | `SOR lines can only be added to a planned or ongoing visit`                                                                                                                                  | Add extra SOR lines                                                                                                                                                                                                                                                                       |                  |
| `400` | `SOR lines can only be added while the timer of the visit is started. Start the timer first`                                                                                                 | Add extra SOR lines                                                                                                                                                                                                                                                                       |                  |
| `400` | `SOR lines cannot be added to this visit because its job has no contract`                                                                                                                    | Add extra SOR lines                                                                                                                                                                                                                                                                       |                  |
| `400` | `The SOR lines <codes> are already on this visit`                                                                                                                                            | Add extra SOR lines                                                                                                                                                                                                                                                                       | `{ sorLineIds }` |
| `404` | `One or more of the selected SOR lines were not found. Refresh the SOR line list and select them again`                                                                                      | Add extra SOR lines                                                                                                                                                                                                                                                                       | `{ sorLineIds }` |
| `400` | `The SOR lines <codes> cannot be added. Select only active SOR lines of the job's company`                                                                                                   | Add extra SOR lines                                                                                                                                                                                                                                                                       | `{ sorLineIds }` |
| `403` | `Only the leader of this gang can see the history of its visits`                                                                                                                             | Visit history, an operative who does not lead the visit's gang                                                                                                                                                                                                                            |
| `403` | `Only the leader of this gang can see the SOR lines of its visits`                                                                                                                           | SOR lines list and available SOR lines, an operative who does not lead the visit's gang                                                                                                                                                                                                   |
| `403` | `Only the leader of this gang can record SOR quantities on its visits`                                                                                                                       | SOR quantity                                                                                                                                                                                                                                                                              |
| `400` | `SOR quantities can only be recorded on a planned or ongoing visit`                                                                                                                          | SOR quantity                                                                                                                                                                                                                                                                              |
| `400` | `SOR quantities can only be recorded while the timer of the visit is started. Start the timer first`                                                                                         | SOR quantity                                                                                                                                                                                                                                                                              |
| `404` | `The selected SOR line was not found on this visit. Refresh the visit and select it again`                                                                                                   | SOR quantity                                                                                                                                                                                                                                                                              |
| `404` | `The selected job visit was not found. Refresh the visit list and select it again`                                                                                                           | Read, update, delete                                                                                                                                                                                                                                                                      |
| `404` | `The selected job was not found. Refresh the job list and select it again`                                                                                                                   | Create; update (when a new date is sent)                                                                                                                                                                                                                                                  |
| `400` | `A visit can only be created for a job that is allocated to a gang. Assign a gang to the job first`                                                                                          | Create                                                                                                                                                                                                                                                                                    |
| `400` | `A visit cannot be created in the past. Select today or a future date`                                                                                                                       | Create                                                                                                                                                                                                                                                                                    |
| `404` | `The selected variation was not found. Refresh the variation list and select it again`                                                                                                       | Create a variation visit                                                                                                                                                                                                                                                                  |                  |
| `400` | `The selected variation belongs to another job`                                                                                                                                              | Create a variation visit                                                                                                                                                                                                                                                                  |                  |
| `400` | `Only an approved variation can have its own visit`                                                                                                                                          | Create a variation visit                                                                                                                                                                                                                                                                  |                  |
| `400` | `This variation is not marked as needing a new visit`                                                                                                                                        | Create a variation visit                                                                                                                                                                                                                                                                  |                  |
| `400` | `This variation already has a visit that is still to be done or has done its work`                                                                                                           | Create a variation visit                                                                                                                                                                                                                                                                  |                  |
| `404` | `The selected gang was not found. Refresh the gang list and select it again`                                                                                                                 | Create                                                                                                                                                                                                                                                                                    |
| `400` | `Gang <gangCode> is inactive and cannot take a visit. Make the gang active or move the job to another gang`                                                                                  | Create                                                                                                                                                                                                                                                                                    |
| `400` | `Only planned visits can be changed`                                                                                                                                                         | Update                                                                                                                                                                                                                                                                                    |
| `400` | `A visit whose timer has started cannot be changed`                                                                                                                                          | Update                                                                                                                                                                                                                                                                                    |
| `400` | `Only planned visits can be deleted`                                                                                                                                                         | Delete                                                                                                                                                                                                                                                                                    |
| `400` | `A visit whose timer has started cannot be deleted`                                                                                                                                          | Delete                                                                                                                                                                                                                                                                                    |
| `400` | `A visit was created for a variation of this visit, so this visit cannot be deleted`                                                                                                         | Delete a visit                                                                                                                                                                                                                                                                            |                  |
| `409` | `The job visit was changed by another request. Please try again`                                                                                                                             | Update, delete, change timer or all timers, submit, change, delete or reject a variation, save a variation PDF, submit a variation in Connect, approve a variation or save its price, request scaffolding, add, change or delete a leader note, say whether a variation needs a new visit |
| `403` | `Only the leader of this gang can change the timers of its visits`                                                                                                                           | Change timer                                                                                                                                                                                                                                                                              |
| `404` | `The selected gang was not found. Refresh the gang list and select it again`                                                                                                                 | Change timer                                                                                                                                                                                                                                                                              |
| `404` | `The selected user was not found. Refresh the user list and select it again`                                                                                                                 | Change timer                                                                                                                                                                                                                                                                              |
| `400` | `Timers can only be changed on a planned or ongoing visit`                                                                                                                                   | Change timer                                                                                                                                                                                                                                                                              |
| `400` | `The timer of <name> has not been started on this visit`                                                                                                                                     | Pause, resume timer                                                                                                                                                                                                                                                                       |
| `400` | `The timer of <name> was already stopped on this visit`                                                                                                                                      | Pause, resume timer                                                                                                                                                                                                                                                                       |
| `400` | `The timer of <name> is already paused`                                                                                                                                                      | Pause timer                                                                                                                                                                                                                                                                               |
| `400` | `The timer of <name> is not paused`                                                                                                                                                          | Resume timer                                                                                                                                                                                                                                                                              |
| `400` | `<name> is not working with this gang today, so their timer cannot be resumed`                                                                                                               | Resume timer                                                                                                                                                                                                                                                                              |
| `400` | `The gang leader cannot leave a visit early. To leave, finish the visit by answering every safety question, adding the before and after photos and the summary, and completing it`           | Left early, for the person leading the gang today                                                                                                                                                                                                                                         |
| `400` | `Submit the arrival at the field first. Work on a visit can only be recorded after the gang has arrived`                                                                                     | Any work on a visit before the arrival: RAMS, leader notes, photos, summary, SOR, material and complete                                                                                                                                                                                   |
| `400` | `Answer every safety question first. Notes, photos, SOR quantities, material and the summary can only be recorded after that`                                                                | Leader notes, before and after photos, summary, SOR and material while a question has no answer                                                                                                                                                                                           |
| `400` | `Add at least one before photo first. After photos, leader notes, SOR quantities, material and the summary can only be recorded after that`                                                  | After photos, leader notes, summary, SOR and material while the visit has no before photo                                                                                                                                                                                                 |
| `403` | `Only the leader of this gang can submit its arrival at the field`                                                                                                                           | Submit the arrival at the field                                                                                                                                                                                                                                                           |
| `400` | `The arrival at the field can only be submitted on an ongoing visit. Start the timer of a planned visit first`                                                                               | Submit the arrival at the field                                                                                                                                                                                                                                                           |
| `400` | `This visit is blocked because a critical safety question was answered no. Contact the planner to remove the block`                                                                          | Starting or resuming timers, any work on a blocked visit and completing it                                                                                                                                                                                                                |
| `400` | `This visit is not blocked`                                                                                                                                                                  | Unblock a visit                                                                                                                                                                                                                                                                           |
| `400` | `A timer of this visit is still running or paused, so its times cannot be changed. Try again after every timer is stopped`                                                                   | Correct a person's start or end time                                                                                                                                                                                                                                                      |
| `400` | `The new times are the same as the saved times`                                                                                                                                              | Correct a person's start or end time                                                                                                                                                                                                                                                      |
| `400` | `A time sheet of this visit is approved, so the visit is locked and its times cannot be changed`                                                                                             | Correct a person's start or end time                                                                                                                                                                                                                                                      |
| `400` | `A time sheet can only be approved on a completed visit`                                                                                                                                     | Approve a time sheet                                                                                                                                                                                                                                                                      |
| `400` | `The branded PDF of this visit is not saved yet. The gang leader must save it before a time sheet is approved`                                                                               | Approve a time sheet                                                                                                                                                                                                                                                                      |
| `400` | `<full name> has no time sheet on this visit`                                                                                                                                                | Approve a time sheet                                                                                                                                                                                                                                                                      |
| `400` | `The time sheet of <full name> is already approved`                                                                                                                                          | Approve a time sheet                                                                                                                                                                                                                                                                      |
| `400` | `The approved time cannot be more than the time worked (<n> minutes)`                                                                                                                        | Approve a time sheet                                                                                                                                                                                                                                                                      |
| `400` | `A reason is required to approve less than the time worked`                                                                                                                                  | Approve a time sheet                                                                                                                                                                                                                                                                      |
| `400` | `The <start or end> time must be on the visit date (<YYYY-MM-DD>), between 00:01 and 23:59 UK time`                                                                                          | Correct a person's start or end time                                                                                                                                                                                                                                                      |
| `400` | `The <start or end> time cannot be in the future`                                                                                                                                            | Correct a person's start or end time                                                                                                                                                                                                                                                      |
| `400` | `The <start or end> time cannot cross the arrival at the field, a pause or a resume`                                                                                                         | Correct a person's start or end time                                                                                                                                                                                                                                                      |
| `400` | `The start time must be before the end time`                                                                                                                                                 | Correct a person's start or end time                                                                                                                                                                                                                                                      |
| `400` | `The times of <full name> would overlap their time on another visit (visit <n> on <YYYY-MM-DD>)`                                                                                             | Correct a person's start or end time                                                                                                                                                                                                                                                      |
| `400` | `Reason is required` / `Reason cannot be longer than 2000 characters`                                                                                                                        | Correct a person's start or end time                                                                                                                                                                                                                                                      |
| `400` | `Send a new start time, a new end time or both`                                                                                                                                              | Correct a person's start or end time                                                                                                                                                                                                                                                      |
| `400` | `Start time must be a date and time with its offset` / `End time must be a date and time with its offset`                                                                                    | Correct a person's start or end time                                                                                                                                                                                                                                                      |
| `404` | `No branded PDF is saved for this visit`                                                                                                                                                     | View the branded PDF                                                                                                                                                                                                                                                                      |
| `400` | `The arrival at the field is already submitted for this visit`                                                                                                                               | Submit the arrival at the field                                                                                                                                                                                                                                                           |
| `403` | `Only the leader of this gang can save the branded PDF of its visits`                                                                                                                        | Get an upload URL for and save the branded PDF                                                                                                                                                                                                                                            |
| `400` | `The branded PDF can only be saved on a completed visit`                                                                                                                                     | Get an upload URL for and save the branded PDF                                                                                                                                                                                                                                            |
| `400` | `The key must be the one of this visit's branded PDF. Upload the PDF and send its key`                                                                                                       | Save the branded PDF                                                                                                                                                                                                                                                                      |
| `400` | `The branded PDF is already saved for this visit`                                                                                                                                            | Get an upload URL for and save the branded PDF                                                                                                                                                                                                                                            |
| `400` | `The timers can only be started on the visit date (<YYYY-MM-DD>)`                                                                                                                            | Start all timers                                                                                                                                                                                                                                                                          |
| `400` | `This gang has no leader today because the leader is not covered. Cover the leader before starting the timers`                                                                               | Start all timers                                                                                                                                                                                                                                                                          |
| `400` | `No one is working with this gang today, so there is no timer to start`                                                                                                                      | Start all timers                                                                                                                                                                                                                                                                          |
| `400` | `These people already have a timer running on another visit: <name> (<email or employee ID>), .... Complete that visit before starting this one`, with `data: { users, ongoingJobVisitIds }` | Start all timers                                                                                                                                                                                                                                                                          |
| `400` | `This gang already has a timer running on another visit (visit <n> on <date>). Complete that visit before starting this one`, with `data: { ongoingJobVisitId }`                             | Start all timers                                                                                                                                                                                                                                                                          |
| `400` | `This gang already has another ongoing visit (visit <n> on <date>). Complete that visit before starting this one`, with `data: { ongoingJobVisitId }`                                        | Start all timers                                                                                                                                                                                                                                                                          |
| `400` | `This gang cannot be changed while a timer is running on its visit <n> on <date>. Complete that visit first`, with `data: { ongoingJobVisitId }`                                             | Update, cover change or delete of a gang                                                                                                                                                                                                                                                  |
| `400` | `This user cannot be changed while a timer is running on visit <n> on <date>. Complete that visit first`, with `data: { ongoingJobVisitId }`                                                 | Any update or delete of a user                                                                                                                                                                                                                                                            |
| `400` | `Everyone working with this gang today already has a timer on this visit`                                                                                                                    | Start all timers                                                                                                                                                                                                                                                                          |
| `400` | `No timer is running on this visit, so there is nothing to pause`                                                                                                                            | Pause all timers                                                                                                                                                                                                                                                                          |
| `400` | `No timer is paused for someone working with this gang today, so there is nothing to resume`                                                                                                 | Resume all timers                                                                                                                                                                                                                                                                         |
| `403` | `Only the leader of this gang can answer the risk assessment of its visits`                                                                                                                  | Answer a risk assessment question                                                                                                                                                                                                                                                         |
| `400` | `The risk assessment can only be answered on a planned or ongoing visit`                                                                                                                     | Answer a risk assessment question                                                                                                                                                                                                                                                         |
| `404` | `The selected risk assessment question was not found on this visit. Refresh the visit and select it again`                                                                                   | Answer a risk assessment question                                                                                                                                                                                                                                                         |
| `400` | `Photos can only be uploaded for the risk assessment of a planned or ongoing visit`                                                                                                          | Photo upload URLs                                                                                                                                                                                                                                                                         |
| `400` | `This question does not need a photo. Submit the answer without photos`                                                                                                                      | Photo upload URLs                                                                                                                                                                                                                                                                         |
| `403` | `Only the leader of this gang can upload photos for the risk assessment of its visits`                                                                                                       | Photo upload URLs                                                                                                                                                                                                                                                                         |
| `400` | `The photos must be the ones uploaded for this question. Request upload URLs, upload the photos and send their keys`                                                                         | Answer a risk assessment question                                                                                                                                                                                                                                                         |
| `400` | `This question is already answered. Update its answer instead`                                                                                                                               | Answer a risk assessment question                                                                                                                                                                                                                                                         |
| `400` | `The RAMS can only be added or changed on a planned or ongoing visit`                                                                                                                        | Add, change or delete a visit-only question or step                                                                                                                                                                                                                                       |
| `400` | `The RAMS of a visit can only be added or changed while its timer is started. Start the timer first`                                                                                         | Add, change or delete a visit-only question or step                                                                                                                                                                                                                                       |
| `400` | `Only a question added to this visit can be changed or deleted`                                                                                                                              | Change or delete a visit-only question                                                                                                                                                                                                                                                    |
| `400` | `An answered question cannot be changed or deleted`                                                                                                                                          | Change or delete a visit-only question                                                                                                                                                                                                                                                    |
| `400` | `Only a step added to this visit can be changed or deleted`                                                                                                                                  | Change or delete a visit-only step                                                                                                                                                                                                                                                        |
| `403` | `Only the leader of this gang can add or change the RAMS of its visits`                                                                                                                      | Add, change or delete a visit-only question or step                                                                                                                                                                                                                                       |
| `404` | `The selected method statement step was not found on this visit. Refresh the visit and select it again`                                                                                      | Change or delete a visit-only step                                                                                                                                                                                                                                                        |
| `400` | `This question is not answered yet. Answer it first`                                                                                                                                         | Update a risk assessment answer                                                                                                                                                                                                                                                           |
| `400` | `The photos must be the ones already on this answer or the ones uploaded for this question. Request upload URLs, upload the photos and send their keys`                                      | Update a risk assessment answer                                                                                                                                                                                                                                                           |
| `400` | `The risk assessment answer can only be changed on a planned or ongoing visit`                                                                                                               | Update a risk assessment answer                                                                                                                                                                                                                                                           |
| `403` | `Only the leader of this gang can change the risk assessment answers of its visits`                                                                                                          | Update a risk assessment answer                                                                                                                                                                                                                                                           |
| `400` | `This question needs at least one photo. Add a photo and submit again`                                                                                                                       | Answer a question that needs a photo                                                                                                                                                                                                                                                      |
| `400` | `This question does not need a photo. Submit the answer without photos`                                                                                                                      | Answer with photos a question that does not need one                                                                                                                                                                                                                                      |
| `400` | `Images can only be uploaded for the notes of a planned or ongoing visit`                                                                                                                    | Leader note image upload URLs                                                                                                                                                                                                                                                             |
| `403` | `Only the leader of this gang can upload before photos for its visits`                                                                                                                       | Before photo upload URLs                                                                                                                                                                                                                                                                  |
| `400` | `Before photos can only be uploaded for a planned or ongoing visit`                                                                                                                          | Before photo upload URLs                                                                                                                                                                                                                                                                  |
| `400` | `Before photos can only be uploaded while the timer of the visit is started. Start the timer first`                                                                                          | Before photo upload URLs                                                                                                                                                                                                                                                                  |
| `403` | `Only the leader of this gang can add before photos to its visits`                                                                                                                           | Add before photos                                                                                                                                                                                                                                                                         |
| `400` | `Before photos can only be added to a planned or ongoing visit`                                                                                                                              | Add before photos                                                                                                                                                                                                                                                                         |
| `400` | `Before photos can only be added while the timer of the visit is started. Start the timer first`                                                                                             | Add before photos                                                                                                                                                                                                                                                                         |
| `400` | `The photos must be the ones uploaded for this visit's before photos. Request upload URLs, upload the photos and send their keys`                                                            | Add before photos                                                                                                                                                                                                                                                                         |
| `400` | `A photo is already on this visit. Upload a new photo`                                                                                                                                       | Add before photos                                                                                                                                                                                                                                                                         |
| `400` | `A visit can have a maximum of 20 before photos. It has <n>`                                                                                                                                 | Add before photos                                                                                                                                                                                                                                                                         |
| `403` | `Only the leader of this gang can delete before photos from its visits`                                                                                                                      | Delete before photos                                                                                                                                                                                                                                                                      |
| `400` | `Before photos can only be deleted from a planned or ongoing visit`                                                                                                                          | Delete before photos                                                                                                                                                                                                                                                                      |
| `400` | `Before photos can only be deleted while the timer of the visit is started. Start the timer first`                                                                                           | Delete before photos                                                                                                                                                                                                                                                                      |
| `404` | `A selected before photo was not found on this visit. Refresh the visit and select it again`                                                                                                 | Delete before photos                                                                                                                                                                                                                                                                      |
| `403` | `Only the leader of this gang can upload after photos for its visits`                                                                                                                        | After photo upload URLs                                                                                                                                                                                                                                                                   |
| `400` | `After photos can only be uploaded for a planned or ongoing visit`                                                                                                                           | After photo upload URLs                                                                                                                                                                                                                                                                   |
| `400` | `After photos can only be uploaded while the timer of the visit is started. Start the timer first`                                                                                           | After photo upload URLs                                                                                                                                                                                                                                                                   |
| `403` | `Only the leader of this gang can add after photos to its visits`                                                                                                                            | Add after photos                                                                                                                                                                                                                                                                          |
| `400` | `After photos can only be added to a planned or ongoing visit`                                                                                                                               | Add after photos                                                                                                                                                                                                                                                                          |
| `400` | `After photos can only be added while the timer of the visit is started. Start the timer first`                                                                                              | Add after photos                                                                                                                                                                                                                                                                          |
| `400` | `The photos must be the ones uploaded for this visit's after photos. Request upload URLs, upload the photos and send their keys`                                                             | Add after photos                                                                                                                                                                                                                                                                          |
| `400` | `A photo is already on this visit. Upload a new photo`                                                                                                                                       | Add after photos                                                                                                                                                                                                                                                                          |
| `400` | `A visit can have a maximum of 20 after photos. It has <n>`                                                                                                                                  | Add after photos                                                                                                                                                                                                                                                                          |
| `403` | `Only the leader of this gang can delete after photos from its visits`                                                                                                                       | Delete after photos                                                                                                                                                                                                                                                                       |
| `400` | `After photos can only be deleted from a planned or ongoing visit`                                                                                                                           | Delete after photos                                                                                                                                                                                                                                                                       |
| `400` | `After photos can only be deleted while the timer of the visit is started. Start the timer first`                                                                                            | Delete after photos                                                                                                                                                                                                                                                                       |
| `404` | `A selected after photo was not found on this visit. Refresh the visit and select it again`                                                                                                  | Delete after photos                                                                                                                                                                                                                                                                       |
| `403` | `Only the leader of this gang can add a summary to its visits`                                                                                                                               | Add the summary                                                                                                                                                                                                                                                                           |
| `400` | `This visit already has a summary. Update it instead`                                                                                                                                        | Add the summary                                                                                                                                                                                                                                                                           |
| `403` | `Only the leader of this gang can see the summary of its visits`                                                                                                                             | Get the summary                                                                                                                                                                                                                                                                           |
| `403` | `Only the leader of this gang can change the summary of its visits`                                                                                                                          | Change the summary                                                                                                                                                                                                                                                                        |
| `403` | `Only the leader of this gang can delete the summary of its visits`                                                                                                                          | Delete the summary                                                                                                                                                                                                                                                                        |
| `400` | `A summary can only be added to a planned or ongoing visit`                                                                                                                                  | Add the summary                                                                                                                                                                                                                                                                           |
| `400` | `A summary can only be added while the timer of the visit is started. Start the timer first`                                                                                                 | Add the summary                                                                                                                                                                                                                                                                           |
| `400` | `The summary can only be changed on a planned or ongoing visit`                                                                                                                              | Change the summary                                                                                                                                                                                                                                                                        |
| `400` | `The summary can only be changed while the timer of the visit is started`                                                                                                                    | Change the summary                                                                                                                                                                                                                                                                        |
| `400` | `The summary can only be deleted from a planned or ongoing visit`                                                                                                                            | Delete the summary                                                                                                                                                                                                                                                                        |
| `400` | `The summary can only be deleted while the timer of the visit is started`                                                                                                                    | Delete the summary                                                                                                                                                                                                                                                                        |
| `404` | `This visit has no summary. Add one first`                                                                                                                                                   | Change or delete the summary                                                                                                                                                                                                                                                              |
| `400` | `Images for the notes of a visit can only be uploaded while its timer is started. Start the timer first`                                                                                     | Leader note image upload URLs                                                                                                                                                                                                                                                             |
| `400` | `Notes can only be added to a visit while its timer is started. Start the timer first`                                                                                                       | Add a leader note                                                                                                                                                                                                                                                                         |
| `404` | `The selected leader note was not found on this visit. Refresh the visit and select it again`                                                                                                | Get one, change or delete a leader note                                                                                                                                                                                                                                                   |
| `403` | `Only the leader of this gang can upload images for the notes of its visits`                                                                                                                 | Leader note image upload URLs                                                                                                                                                                                                                                                             |
| `400` | `Notes can only be added to a planned or ongoing visit`                                                                                                                                      | Add a leader note                                                                                                                                                                                                                                                                         |
| `400` | `Notes can only be deleted from a planned or ongoing visit`                                                                                                                                  | Delete a leader note                                                                                                                                                                                                                                                                      |
| `400` | `Notes can only be deleted from a visit while its timer is started. Start the timer first`                                                                                                   | Delete a leader note                                                                                                                                                                                                                                                                      |
| `403` | `Only the leader of this gang can delete notes from its visits`                                                                                                                              | Delete a leader note                                                                                                                                                                                                                                                                      |
| `400` | `Notes can only be changed on a planned or ongoing visit`                                                                                                                                    | Change a leader note                                                                                                                                                                                                                                                                      |
| `400` | `Notes can only be changed on a visit while its timer is started. Start the timer first`                                                                                                     | Change a leader note                                                                                                                                                                                                                                                                      |
| `400` | `The images must be the ones already on this note or the ones uploaded for this visit's notes. Request upload URLs, upload the images and send their keys`                                   | Change a leader note                                                                                                                                                                                                                                                                      |
| `403` | `Only the leader of this gang can change notes of its visits`                                                                                                                                | Change a leader note                                                                                                                                                                                                                                                                      |
| `403` | `Only the leader of this gang can add notes to its visits`                                                                                                                                   | Add a leader note                                                                                                                                                                                                                                                                         |
| `400` | `The images must be the ones uploaded for this visit's notes. Request upload URLs, upload the images and send their keys`                                                                    | Add a leader note                                                                                                                                                                                                                                                                         |
| `400` | `An image is already on another note of this visit. Upload a new image for this note`                                                                                                        | Add a leader note                                                                                                                                                                                                                                                                         |
| `409` | `Another visit was added to this gang's day at the same moment. Please try again`                                                                                                            | Create, update (to another day): the visit number was taken                                                                                                                                                                                                                               |
| `403` | `Only the leader of this gang can request scaffolding for its visits`                                                                                                                        | Request scaffolding                                                                                                                                                                                                                                                                       |
| `400` | `Scaffolding can only be requested on a planned or ongoing visit`                                                                                                                            | Request scaffolding                                                                                                                                                                                                                                                                       |
| `400` | `Scaffolding is already requested for this visit`                                                                                                                                            | Request scaffolding                                                                                                                                                                                                                                                                       |
| `403` | `Only the leader of this gang can upload variation images for its visits`                                                                                                                    | Get variation image upload URLs                                                                                                                                                                                                                                                           |
| `403` | `Only the leader of this gang can submit variations for its visits`                                                                                                                          | Submit a variation                                                                                                                                                                                                                                                                        |
| `400` | `Variation images can only be uploaded for a planned or ongoing visit`                                                                                                                       | Get variation image upload URLs                                                                                                                                                                                                                                                           |
| `400` | `A variation can only be submitted on a planned or ongoing visit`                                                                                                                            | Submit a variation                                                                                                                                                                                                                                                                        |
| `400` | `This visit already has 10 variations, which is the most a visit can have`                                                                                                                   | Submit a variation                                                                                                                                                                                                                                                                        |
| `400` | `An image is already on another variation of this visit. Upload a new image for this variation`                                                                                              | Submit a variation                                                                                                                                                                                                                                                                        |
| `403` | `Only the leader of this gang can change variations of its visits`                                                                                                                           | Change a variation                                                                                                                                                                                                                                                                        |
| `403` | `Only the leader of this gang can delete variations of its visits`                                                                                                                           | Delete a variation                                                                                                                                                                                                                                                                        |
| `400` | `Variations can only be changed on a planned or ongoing visit`                                                                                                                               | Change a variation                                                                                                                                                                                                                                                                        |
| `400` | `Variations can only be deleted from a planned or ongoing visit`                                                                                                                             | Delete a variation                                                                                                                                                                                                                                                                        |
| `404` | `The selected variation was not found on this visit. Refresh the visit and select it again`                                                                                                  | Change, delete or reject a variation, get rejection proof, approval proof or PDF upload URLs, save a variation PDF, submit a variation in Connect, approve a variation, save a variation price, say whether a variation needs a new visit                                                 |
| `400` | `Only a draft variation can be changed`                                                                                                                                                      | Change a variation                                                                                                                                                                                                                                                                        |
| `400` | `Only a draft variation can be deleted`                                                                                                                                                      | Delete a variation                                                                                                                                                                                                                                                                        |
| `400` | `This variation is already approved or rejected`                                                                                                                                             | Get rejection proof, approval proof or PDF upload URLs, reject a variation, save a variation PDF, submit a variation in Connect, approve a variation, save a variation price                                                                                                              |
| `400` | `A PDF is already created for this variation, so it cannot be changed. Delete it and submit a new one`                                                                                       | Change a variation                                                                                                                                                                                                                                                                        |
| `400` | `Add the price of this variation before creating its PDF`                                                                                                                                    | Get PDF upload URL, save a variation PDF                                                                                                                                                                                                                                                  |
| `400` | `The key must be one of this variation's PDF. Upload the PDF and send its key`                                                                                                               | Save a variation PDF                                                                                                                                                                                                                                                                      |
| `400` | `This variation is already submitted in Connect`                                                                                                                                             | Get PDF upload URL, save a variation PDF, submit a variation in Connect                                                                                                                                                                                                                   |
| `400` | `Create the PDF of this variation before submitting it in Connect`                                                                                                                           | Submit a variation in Connect                                                                                                                                                                                                                                                             |
| `400` | `Submit this variation in Connect before approving it`                                                                                                                                       | Get approval proof upload URLs, approve a variation                                                                                                                                                                                                                                       |
| `400` | `Approve this variation before saying whether it needs a new visit`                                                                                                                          | Say whether a variation needs a new visit                                                                                                                                                                                                                                                 |                  |
| `400` | `This variation has no price, so it cannot be planned`                                                                                                                                       | Say whether a variation needs a new visit, for an approved variation without a price                                                                                                                                                                                                      |                  |
| `400` | `The extra work cannot be done in this visit because it is not planned or ongoing. It needs a new visit`                                                                                     | Say that the work of a variation is done in a completed, cancelled or postponed visit                                                                                                                                                                                                     |                  |
| `400` | `A new visit was already created for this variation, so it cannot be done in this visit. Cancel that visit first`                                                                            | Say that the work of a variation with its own visit is done in the original visit                                                                                                                                                                                                         |                  |
| `400` | `Add the price of this variation before approving it`                                                                                                                                        | Get approval proof upload URLs, approve a variation                                                                                                                                                                                                                                       |
| `400` | `The images must be the ones uploaded as approval proof for this variation. Request upload URLs, upload the images and send their keys`                                                      | Approve a variation                                                                                                                                                                                                                                                                       |
| `400` | `The images must be the ones uploaded as rejection proof for this variation. Request upload URLs, upload the images and send their keys`                                                     | Reject a variation                                                                                                                                                                                                                                                                        |
| `400` | `The images must be the ones already on this variation or the ones uploaded for this visit's variations. Request upload URLs, upload the images and send their keys`                         | Change a variation                                                                                                                                                                                                                                                                        |
| `400` | `The images must be the ones uploaded for this visit's variation. Request upload URLs, upload the images and send their keys`                                                                | Submit a variation                                                                                                                                                                                                                                                                        |

The visit number is the highest number of the gang's visits of that UTC day plus one. A unique index on the gang, the day and the number refuses a second visit with the same number, so two visits saved at the same moment cannot share one; the service reads the number again and saves up to five times, then returns the `409`. The contract and due dates never refuse a visit: they only set `isOutOfRange` (the due date is the job's client due date, or its planned due date when there is none).

An update saves only if the visit's `updatedAt` is still the one that was read and the visit is still `planned`; delete removes it only while it is `planned`. Otherwise the request gets the `409`.

The list's query errors are validation errors (`400`), including `Visit date to cannot be before visit date from`.

### Audit logs

The list has no business errors of its own. Its query errors are validation errors (`400`), and an unknown `actorUserId` returns an empty list.

The CSV export reads its first batch before sending anything, so a database error at the start returns the normal JSON error. A failure after the download has started cannot change the status code, so the response is cut off (`res.destroy`) and the client receives an incomplete file.

## 8. Error data shapes

| Error                       | `data`                                                                                                 |
| --------------------------- | ------------------------------------------------------------------------------------------------------ |
| Validation                  | `{ "errors": [{ "field": "email", "message": "..." }] }`                                               |
| Gang setting threshold      | `{ "understaffedThreshold": 4, "maxMembersPerGang": 3 }`                                               |
| Gang size                   | `{ "totalMembers": 4, "maxMembersPerGang": 3 }` or `{ "totalMembers": 1, "understaffedThreshold": 2 }` |
| Gang users not found        | `{ "userIds": ["673f443b2fcf79db12a34700"] }`                                                          |
| Gang users that cannot join | `{ "users": [{ "_id": "673f...", "fullName": "Ali Khan", "employeeId": "4821" }] }`                    |
| Client companies not found  | `{ "companyIds": ["673f443b2fcf79db12a34700"] }`                                                       |
| Client contracts            | `{ "contracts": 2 }`                                                                                   |
| Everything else             | `null`                                                                                                 |

## 9. Database errors

### `CastError`: value of the wrong type (400)

Converter: `handleCastError`. Raised when Mongoose cannot convert a value to the field's type, e.g. a malformed id. Ids are validated with Zod first, so this is a safety net.

```json
{ "status": "fail", "message": "Invalid value for field \"_id\"", "data": null }
```

### `ValidationError`: a schema rule failed (400)

Converter: `handleValidationError`. Raised by `create` and by updates with `runValidators: true`. Zod checks the request first, so this appears only when the two disagree.

```json
{
  "status": "fail",
  "message": "Validation failed",
  "data": {
    "errors": [
      { "field": "fullName", "message": "Path `fullName` is required." }
    ]
  }
}
```

### Duplicate key (`11000`): unique value already exists (400)

Converter: `handleDuplicateKeyError`. Raised when a write breaks a unique index, e.g. a second company with the same registered business name or company number. Services should check these first and give a clearer message, so this appears when two requests save the same value at the same moment.

```json
{
  "status": "fail",
  "message": "A record with this value already exists",
  "data": null
}
```

### Missing records

`findById`, `findByIdAndUpdate` and `findByIdAndDelete` do **not** throw for a missing record: they return `null`, and the service throws its own `404`.

### All other database errors (500)

Not mapped, so logged and returned as the generic 500. Examples: connection lost during a request, timeout, a wrongly written query. A database that cannot be reached before the request starts is a 503 instead (see 6.9). There is no automatic retry in application code.

```json
{
  "status": "error",
  "message": "Something went wrong. Please try again later.",
  "data": null
}
```

The same response is used for every other unknown error, including programming bugs.

## 10. Server logs

| Log                                                                        | Meaning                                                                             |
| -------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| Request line (`morgan`)                                                    | Every request with its status. `dev` format in development, `combined` otherwise    |
| `UNEXPECTED ERROR:`                                                        | An unknown error behind a 500, with the full error                                  |
| `Failed to start server:`                                                  | The port could not be opened                                                        |
| `AUDIT LOG NOT SAVED:`                                                     | An action happened but was not recorded, with the actor, area, action and the error |
| `Failed to send credentials email:`                                        | A user was created without receiving the email                                      |
| `Failed to start the application:`                                         | Startup failed, usually the database connection                                     |
| `DATABASE CONNECTION FAILED:`                                              | A request could not reach the database (503), with the full error                   |
| `UNCAUGHT EXCEPTION! Shutting down...`                                     | Process-level error                                                                 |
| `UNHANDLED REJECTION! Shutting down...`                                    | Process-level error                                                                 |
| `SIGINT received. Shutting down...` / `SIGTERM received. Shutting down...` | Stop signal                                                                         |
| `Shutdown took too long. Forcing exit.`                                    | In-flight requests did not finish within 10 seconds                                 |
| `Error while disconnecting from the database:`                             | Shutdown problem                                                                    |

Logs go to the console only.

### Errors that are caught and not returned

| Where                   | What is caught             | Result                                                                                                                       |
| ----------------------- | -------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `createAuditLogService` | Failed audit log write     | Logged as `AUDIT LOG NOT SAVED:` with actor, area and action. The request still succeeds                                     |
| `createUserService`     | Failed credentials email   | Logged as `Failed to send credentials email:`. `201` with `emailSent: false`. The request waits until the email attempt ends |
| `originMiddleware`      | Unreadable `Referer`       | Treated as no origin → 403                                                                                                   |
| `databaseMiddleware`    | Failed database connection | Logged as `DATABASE CONNECTION FAILED:` → 503. The next request tries to connect again                                       |
| `logoutService`         | Invalid refresh token      | Treated as already signed out                                                                                                |
| `server.ts` shutdown    | Failed database disconnect | Logged, the process still exits                                                                                              |

Do not add other silent `catch` blocks. Catch an error only when the request must continue or when it needs a clearer response.

## 11. Errors outside requests

Handled in [src/server.ts](../../src/server.ts). A serverless host (e.g. Vercel) runs the app exported by `app.ts` and never runs `server.ts`: there is no startup connection, no process handlers and no graceful shutdown, the platform manages the instances, and the database connection is opened by the first `/api` request (see 6.9).

### Startup

1. Imports run first. `src/lib/env.ts` validates every environment variable and throws `Invalid environment variables:` with a list of all invalid ones. This happens before the handlers below are registered, so Node prints the error and exits.
2. The process handlers are registered.
3. `connectDB()` connects to the database.
4. The server starts listening.

| Situation                               | What happens                | Exit code |
| --------------------------------------- | --------------------------- | --------- |
| Invalid or missing environment variable | Startup stops with the list | 1         |
| Database unreachable at startup         | Logged, then shutdown       | 1         |
| Port already in use                     | Logged, exits immediately   | 1         |

### While running

| Situation                                                | What happens                                                       | Exit code |
| -------------------------------------------------------- | ------------------------------------------------------------------ | --------- |
| `uncaughtException` (e.g. thrown inside a timer)         | Logged, exits **immediately** because the process state is unknown | 1         |
| `unhandledRejection`                                     | Logged, then graceful shutdown                                     | 1         |
| `SIGINT` (Ctrl+C) or `SIGTERM` (platform or Docker stop) | Graceful shutdown                                                  | 0         |
| Database lost after startup                              | Affected requests return 500, the server keeps running             | None      |

Graceful shutdown: stop accepting requests, let in-flight requests finish, disconnect from the database, exit. If it takes longer than 10 seconds, the process exits with code 1. A second signal or error during a shutdown is ignored.

The application does not restart itself. The hosting platform or a process manager must do that.

## 12. Adding or changing an error

### Writing the message

A person with no technical knowledge must be able to read the `message` alone and know exactly what went wrong and what to do next.

1. **Say what is wrong, exactly.** Point to the record, field or value that caused it.
2. **Name records the way the user knows them**, never by id only.
3. **Say what to do** to fix it.
4. **Use plain words.** No internal names such as model, field or error code names.
5. **Keep `data` for the frontend**: ids, names and counts in a structured form, beside the message and never instead of it.

Never reveal secrets or internal details to make a message clearer.

**An expected business error**

1. Throw `new AppError(status, message, data)` in the service.
2. Add it to the tables in [section 7](#7-business-errors-by-area).

**A new kind of library or database error**

1. Add a converter function in `errorController.ts` next to the existing ones.
2. Add a branch in `globalErrorHandler` before the final `else`, always producing an `AppError` so the response shape stays the same.
3. Document it here.

**A validation message**

1. Set it in the schema in `src/validations/`.
2. Update the table in [section 6.6](#66-validation-errors-400).

# Backend Architecture: MVC with a Service Layer

This document describes how the backend is organized: what each folder and file is responsible for, and how a request moves through them. It is generic. Features and API contracts are not listed here; `<entity>` stands for any resource.

## 1. Tech Stack

| Concern             | Choice                                                  |
| ------------------- | ------------------------------------------------------- |
| Runtime             | Node.js 24+ with TypeScript 6.0, compiled to CommonJS   |
| HTTP framework      | Express 5                                               |
| Database            | MongoDB                                                 |
| ODM                 | Mongoose 9                                              |
| Validation          | Zod 4, for requests and environment variables           |
| Linting, formatting | ESLint with `typescript-eslint`; Prettier               |
| Logging             | `morgan`                                                |
| Security            | `helmet`, `cors`, rate limiting, body limit, sanitizing |
| Authentication      | JWT in httpOnly cookies; `bcrypt` for secrets           |
| Dev runner          | `tsx watch`                                             |

Package versions and the reasons for each choice are in [backendSetup.md](./backendSetup.md).

## 2. Layers

```
Request → route → middleware → controller → service → model → database
                                    ↓
                                 response
```

| Layer      | Responsibility                                        | Never does                         |
| ---------- | ----------------------------------------------------- | ---------------------------------- |
| Route      | Maps a method and path to middleware and a controller | Business logic                     |
| Middleware | Validation and request preparation                    | Business logic                     |
| Controller | Reads validated input, calls a service, responds      | Business rules or model access     |
| Service    | Business rules and all database queries               | Reading `req` or writing `res`     |
| Model      | Mongoose schema: fields, types, defaults, indexes     | Business rules across many records |

The code is organized by layer, and each layer is split into one file per entity. It is not a "feature folder" architecture.

## 3. Folder Structure

```
docs/
  backend-app-architecture/  Architecture documents
  api-integration-guides/    API contract for the frontend, one guide per resource
src/
  app.ts             Builds the Express app
  server.ts          Starts the app
  routes/            URL definitions
  middlewares/       Steps that run before a controller
  controllers/       Request and response handling, plus the global error handler
  services/          Business logic and database queries
  models/            Mongoose schemas and models
  validations/       Zod schemas for requests
  types/             TypeScript types
  constants/         Runtime constant values
  utils/             Reusable helper functions
  lib/               Configuration
  migrations/        One-off data migrations, run by hand with `npx tsx`
  response-types/    Request and response types for the frontend, never imported by the backend
```

## 4. Entry Points

### `src/server.ts`

1. Imports `./lib/env` first, so a missing or invalid environment variable stops the startup.
2. Registers the process-level safety nets (`uncaughtException`, `unhandledRejection`) and stop-signal handlers (`SIGINT`, `SIGTERM`).
3. Connects to the database through `connectDB()`, and exits with code 1 if it fails. The connection is shared with `databaseMiddleware`, so requests reuse it.
4. Starts listening on `env.PORT`, and exits with code 1 if the port cannot be opened.
5. On shutdown, stops accepting requests, lets in-flight requests finish (at most 10 seconds), disconnects from the database, then exits.

### `src/app.ts`

Assembles and exports the Express app. It never calls `listen()`, so the app can be imported on its own (e.g. in tests, or by a serverless host such as Vercel, which runs the exported app and never runs `server.ts`). It imports `./lib/db` first, so the global plugin that turns off `__v` is registered before any model loads. The order of registration matters:

1. Proxy setting (`trust proxy`)
2. Request logging
3. Security headers
4. CORS
5. Health check (`GET /health`)
6. Origin check (so the health check needs no `Origin`)
7. Rate limiting (`/api` only)
8. Body parser, with a size limit
9. Cookie parser
10. Input sanitizing (NoSQL operators and HTML)
11. Database connection (`/api` only)
12. Feature routers, one per entity
13. Catch-all 404 handler
14. Global error handler, always last

## 5. Folder Roles

### `src/routes/`

- One `<entity>Route.ts` per entity, mounted in `app.ts` under `/api/v1/<entities>`.
- Each route chains, from left to right: validation, then the controller.
- Contains wiring only.
- Each route has two comment lines above it: a numbered `// Api # N` comment, then `// METHOD (root)/api/v1/...`.

### `src/middlewares/`

- Code that runs before a controller and calls `next()`, or passes an error to it.
- `validation(schema, source)` checks `body`, `query` or `params` and stores the parsed data on `req.validatedBody`, `req.validatedQuery` or `req.validatedParams`. Express 5 makes `req.query` read-only, so the original request properties are not overwritten.
- `sanitize` removes NoSQL operators and escapes HTML in the request.
- `databaseMiddleware` waits for the shared database connection on `/api` paths, opening it if needed (on a serverless host, the first request of an instance opens it), and passes a 503 if the database cannot be reached.
- `originMiddleware` rejects a request whose `Origin` (or `Referer`) is missing or not in `ALLOWED_ORIGINS`.
- Authentication: `protect` reads the access token cookie, checks through a service that the account is still active (ending its session if it is not) and sets `req.user`; `restrictTo(...roles)` allows only the given roles.
- ObjectId conversion: `mongoObjectIdQuery(fields)` runs after query validation on list routes and converts the named query values to ObjectIds, because `Model.aggregate` does not cast strings.

### `src/controllers/`

- One `<entity>Controller.ts` per entity, plus `errorController.ts` (the global error handler).
- Each controller is wrapped in `catchAsync`, so it needs no `try/catch`.
- A controller does three things: reads the validated input, calls services, and sends the result with `sendResponse`.
- For an action that must be tracked, the controller calls `createAuditLogService` after the action's service succeeds. The log is saved separately from the change: a failed log write is reported on the server and never fails the request. Each log names the area of the app it belongs to; the list of areas grows with the app.
- Controllers never import a model.

### `src/services/`

- One `<entity>Service.ts` per entity.
- Holds the business rules and is the only layer that uses models.
- Receives plain data and returns data; throws `AppError` when a business rule fails.
- Writes that must succeed or fail together (across documents or collections) run in one transaction with `mongoose.connection.transaction`, which needs a replica set. A record that may be changed by two requests at the same moment is saved only if its `updatedAt` is still the one that was read, otherwise `409`.

### `src/models/`

- One `<entity>Model.ts` per entity, exporting the model as the default export.
- Model names are singular PascalCase (`User`); the collection name is passed explicitly as plural camelCase (`users`).
- Every model uses `timestamps: true`, so documents have `_id`, `createdAt` and `updatedAt`. A model whose records are never edited (such as an audit log) uses `timestamps: { createdAt: true, updatedAt: false }`.
- A stored reference ends in `Id` (`companyId`). The referenced record is returned under `<name>Details` (`companyDetails`) through a virtual declared on the schema and filled in with `populate`.
- Secret fields use `select: false`, so a query returns them only when it asks for them with `select("+field")`.
- No model stores `__v`: a global plugin in `src/lib/db.ts` turns off Mongoose's version key. It applies only to models created after it is registered, so `src/lib/db.ts` is imported before any model.
- A model's TypeScript type is inferred from its schema in `src/types/<entity>Type.ts`, never written by hand: `export type <Entity> = InferSchemaType<(typeof <Entity>Model)["schema"]>` for the stored fields, and `export type <Entity>Document = HydratedDocument<<Entity>>` for a document returned by a query.

### `src/validations/`

- One `<entity>Validation.ts` per entity with the Zod schemas for params, body and query.
- Schemas are strict objects, so unknown fields are rejected. They also trim strings and check formats and limits.

### `src/types/`

- All backend TypeScript types, one `<entity>Type.ts` per entity, including types inferred from Zod schemas.
- `commonType.ts` holds types shared by every entity.
- `expressTypes.d.ts` adds the validated data to Express's `Request`.

### `src/constants/`

- All runtime values, one `<entity>Constant.ts` per entity, or a descriptive name for a group with no entity (`originConstant.ts`). No types.

### `src/utils/`

- Reusable helpers, either shared (`AppError`, `catchAsync`, `sendResponse`, `APIFeatures`) or per entity (`<entity>Util.ts`, e.g. tokens and cookies in `authUtil.ts`).

### `src/lib/`

- Configuration only, one file per config: `env.ts` (the validated environment), `db.ts` (the database connection), `mailer.ts` (the SMTP transporter, created once and reused) and `s3.ts` (the AWS S3 client, created once and reused).

### `src/response-types/`

- One `<entity>ResponseType.ts` per resource: the request bodies and responses of its APIs, as JSON values (ids and dates are strings).
- Only for the frontend, which copies each file into its own project. So a file has no imports, and no backend code imports it. A type the backend needs goes in `src/types/`.
- Kept in step with the resource's guide in `docs/api-integration-guides/`, which links to it.

### `docs/api-integration-guides/`

- One `<entity>ApiIntegrationGuide.md` per resource: the frontend contract for its APIs (rules, access, request fields, success responses and every error).
- Updated in the same change as any API it describes, together with the resource's file in `src/response-types/`.

### Naming

- Folders are kebab-case.
- Files are camelCase with a singular entity name and a singular suffix (`userRoute.ts`, `userService.ts`).
- Tools that require their own file name or location follow the tool (`eslint.config.mjs`, `tsconfig.json`).

## 6. Request Lifecycle

Example: `PATCH /api/v1/<entities>/:id`

```
app.ts middleware                (logging, security, body parsing, sanitizing)
route
  → validation(schema, "params") (→ req.validatedParams)
  → validation(schema, "body")   (→ req.validatedBody)
  → controller (catchAsync)
      → service                  (business rules, database queries)
          → model
      ← sendResponse(res, statusCode, { status, message, data })
  any thrown error → next(err) → global error handler
```

See [requestLifeCycle.md](./requestLifeCycle.md) for each step in detail.

## 7. Responses and Errors

Every response, success or failure, has the same shape:

```json
{ "status": "success" | "fail" | "error", "message": "string", "data": unknown }
```

- `status` is `"success"` for 2xx, `"fail"` for 4xx and `"error"` for 5xx.
- `data` is an object with named keys, or `null`, never a bare array or value.
- A looked-up record is returned under `<name>Details`. `sendResponse` then leaves out the id field beside it (`<name>Id` or `<name>Ids`), so the client reads `<name>Details._id`. Stored fields, request bodies and query parameters keep the ids. Values that turn themselves into JSON (Mongoose documents, dates, ObjectIds) are not walked, so services return lean objects when ids must be removed.

Expected errors are thrown as `AppError` (status code, message, optional `data`) from any layer. The global error handler turns every error into the response shape:

| Error                                | Response                                     |
| ------------------------------------ | -------------------------------------------- |
| `AppError`                           | Sent as-is                                   |
| Mongoose `CastError`                 | 400                                          |
| Mongoose `ValidationError`           | 400 with per-field messages                  |
| MongoDB duplicate key (`11000`)      | 400                                          |
| Malformed JSON body                  | 400                                          |
| Body over the size limit             | 413                                          |
| Malformed URL (`URIError`)           | 400                                          |
| Anything else (logged on the server) | 500 with a generic message, no internal data |

See [errorHandling.md](./errorHandling.md) for example responses.

## 8. Service Layer Conventions

```ts
// FUNCTION: <short explanation of what it does>
export const someService = async (args) => {
  // Step 1: ...
  // Step 2: ...
  throw new AppError(404, "Not found"); // on business-rule violation
  return data;
};
```

- Every service, controller and util function has a one-line `// FUNCTION:` comment above it.
- Return types are inferred from the query. Never use `any`.
- `findById` and the `findByIdAnd...` methods return `null` for a missing record, so the service throws the 404 itself.
- Updates pass `runValidators: true`, because Mongoose skips schema rules on updates by default, and `returnDocument: "after"` to get the updated document.

### List endpoints

`APIFeatures` (`src/utils/apiFeatures.ts`) builds the aggregation pipeline for lists (`filter()`, `filterIn()`, `search()`, `sort()`, `projection()`, `addStages()`, `paginate()`, `exec()`) and runs it with `Model.aggregate`. It sorts newest first (`createdAt`, then `_id`) unless another default is chained with `sort()`. The pagination details are returned inside `data` next to the list.

- Aggregation pipelines bypass the schema: they do not cast strings to ObjectIds (`mongoObjectIdQuery` does), do not apply `select: false` (a `$lookup` removes secret fields itself with `$project`) and do not fill virtuals (a `$lookup` names its result `<name>Details`).
- Pipelines are written inline in the service function that uses them, never shared.

### Aggregation list filters and stage order

- First build the required `basePipeline` inside the service function (an empty array if no stages are needed), adding each conditional stage with its own `if` statement. Then use the `APIFeatures` methods wherever they cover the list behavior. Do not reimplement a supported method with manual stages. `filter()` matches a field against one value; `filterIn()` matches it against any value of a list in the query.
- If a filter or search depends on a field from a related collection, put the required `$lookup` (and any `$unwind` or field-shaping stages) in `basePipeline`, before constructing `APIFeatures`, so the `$match` of `.filter()` or `.search()` runs after it.
- If a lookup is only needed to attach related data to the response, add it with `addStages()` after filtering and searching, so it runs only for the documents left.
- Use `addStages()` only when the required operation or stage order cannot be handled by `basePipeline` together with the other methods. It appends stages exactly where it is chained.

## 9. Configuration

- Environment variables are loaded from `.env` and validated once at startup by `src/lib/env.ts`. There are no default values.
- The rest of the app reads the typed `env` object, never `process.env`.
- `src/lib/db.ts` opens the one shared Mongoose connection used by every model. `connectDB()` keeps the attempt in progress or done, so later calls reuse it; a failed attempt is forgotten, so the next call tries again.
- `src/lib/mailer.ts` creates the one shared SMTP transporter from the `SMTP_*` variables.
- `src/lib/s3.ts` creates the one shared AWS S3 client from the `AWS_*` variables.

## 10. Scripts

| Script              | Purpose                                 |
| ------------------- | --------------------------------------- |
| `dev`               | Lint, then run the server in watch mode |
| `build`             | Compile `src/` to `dist/`               |
| `start`             | Run the compiled build                  |
| `typecheck`         | Type-check without emitting             |
| `lint` / `lint:fix` | Run ESLint / auto-fix                   |

## 11. Not Set Up Yet

These parts of the old backend are not part of this architecture yet. Add them to this document when they are built:

Nothing at the moment.

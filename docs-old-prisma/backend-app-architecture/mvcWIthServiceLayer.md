# Backend Architecture — MVC with a Service Layer

This document describes how the backend is organised: what each folder and file is responsible for, and how a request moves through them. It is generic. Features and API contracts are not listed here; `<entity>` stands for any resource.

## 1. Tech Stack

| Concern             | Choice                                                          |
| ------------------- | --------------------------------------------------------------- |
| Runtime             | Node.js with TypeScript, compiled to CommonJS                   |
| HTTP framework      | Express 5                                                       |
| Database            | MongoDB                                                         |
| ORM                 | Prisma 6 (Prisma 7 does not support MongoDB)                    |
| Data migrations     | `migrate-mongo`                                                 |
| Validation          | Zod, for requests and environment variables                     |
| Authentication      | JWT in httpOnly cookies; `bcrypt` for secrets                   |
| Linting, formatting | ESLint with `typescript-eslint`; Prettier                       |
| Security            | `helmet`, `cors`, origin check, rate limiting, input sanitizing |

## 2. Layers

```
Request → route → middleware → controller → service → Prisma → database
                                    ↓
                                 response
```

| Layer      | Responsibility                                         | Never does                      |
| ---------- | ------------------------------------------------------ | ------------------------------- |
| Route      | Maps a method and path to middleware and a controller  | Business logic                  |
| Middleware | Authentication, roles, validation, request preparation | Business logic                  |
| Controller | Reads validated input, calls a service, responds       | Business rules or Prisma access |
| Service    | Business rules and all database queries                | Reading `req` or writing `res`  |

The code is organised by layer, and each layer is split into one file per entity. It is not a "feature folder" architecture.

## 3. Folder Structure

```
prisma/
  schema.prisma      Stores the database schema: datasource, generator, models
prisma.config.ts     Prisma CLI configuration
docs/                Architecture documents and API integration guides
src/
  app.ts             Builds the Express app
  server.ts          Starts the app
  routes/            URL definitions
  middlewares/       Steps that run before a controller
  controllers/       Request and response handling
  services/          Business logic and database queries
  validations/       Zod schemas for requests
  types/             TypeScript types
  constants/         Runtime constant values
  utils/             Reusable helper functions
  lib/               Configuration
  response-types/    Response types for the frontend
  migrations/        Data migrations
  generated/         Generated Prisma Client
```

## 4. Entry Points

### `src/server.ts`

Starts and stops the application:

1. Loads the configuration first, so a missing or invalid environment variable stops the startup.
2. Registers the process-level safety nets (`uncaughtException`, `unhandledRejection`) and stop-signal handlers (`SIGINT`, `SIGTERM`).
3. Connects to the database, and exits if it is unreachable.
4. Starts listening on the configured port.
5. On shutdown, stops accepting requests, lets in-flight requests finish, disconnects from the database, then exits.

### `src/app.ts`

Assembles and exports the Express app. It never calls `listen()`, so the app can be imported on its own (e.g. in tests). The order of registration matters:

1. Proxy setting (`trust proxy`)
2. Request logging
3. Security headers
4. CORS, the health check, then the origin check (so the health check needs no `Origin`)
5. Rate limiting
6. Body parser (with a size limit) and cookie parser
7. Input sanitizing (NoSQL operators and HTML)
8. Feature routers, one per entity
9. Catch-all 404 handler
10. Global error handler — always last

## 5. Folder Roles

### `src/routes/`

- One `<entity>Route.ts` per entity, mounted in `app.ts`.
- Each route chains, from left to right: authentication, role check, validation, controller.
- Contains wiring only.
- Each route has two comment lines above it: a numbered `// Api # N` comment, then `// METHOD (root)/api/v1/...`.

### `src/middlewares/`

- Code that runs before a controller and calls `next()`, or passes an error to it.
- Authentication: `protect` reads the access token, checks through a service that the account is still active (ending its session if it is not) and sets `req.user`; `restrictTo(...roles)` allows only the given roles.
- Validation: `validation(schema, source)` checks `body`, `query` or `params` and stores the parsed data on `req.validatedBody`, `req.validatedQuery` or `req.validatedParams`. Express 5 makes `req.query` read-only, so the original request properties are not overwritten.
- ObjectId conversion: `mongoObjectIdQuery(fields)` runs after query validation on list routes and converts only the named query values to `{ $oid: value }` for aggregation pipelines.

### `src/controllers/`

- One `<entity>Controller.ts` per entity, plus `errorController.ts` (the global error handler).
- Each controller is wrapped in `catchAsync`, so it needs no `try/catch`.
- A controller does three things: reads the validated input, calls services, and sends the result with `sendResponse`.
- For an action that must be tracked, the controller calls `createAuditLogService` after the action's service succeeds. The log is saved separately from the change: a failed log write is reported on the server and never fails the request.

### `src/services/`

- One `<entity>Service.ts` per entity.
- Holds the business rules and is the only layer that uses Prisma.
- Receives plain data and returns data; throws `AppError` when a business rule fails.
- Contains only service functions. One service may serve several controllers, or be called by another service inside a transaction.

### `src/validations/`

- One `<entity>Validation.ts` per entity with the Zod schemas for params, body and query.
- Schemas reject unknown fields (`.strict()`) and handle trimming, formats and limits.

### `src/types/`

- All backend TypeScript types, one `<entity>Type.ts` per entity, including types inferred from Zod schemas.
- `expressTypes.d.ts` adds the validated data and the signed-in user to Express's `Request`.

### `src/constants/`

- All runtime values, one `<entity>Constant.ts` per entity. No types.

### `src/utils/`

- Reusable helpers, either shared (`AppError`, `catchAsync`, `sendResponse`, `APIFeatures`) or per entity (`<entity>Util.ts`).

### `src/lib/`

- Configuration only, one file per config: the validated environment, the database client, other external clients and the migration settings.

### `src/response-types/`

- Response types that are copied into the frontend project. The backend never imports them.

### `src/migrations/`

- Scripts that change existing documents (see Data Migrations).

### `src/generated/`

- The Prisma Client generated from the schema. It is never edited, committed or linted.

### Shared files and naming

- Folders are kebab-case.
- Files are camelCase with a singular entity name and a singular suffix.
- Code shared by more than one entity, or tied to none, goes in that folder's `common<Suffix>.ts`; a generic helper that suits its own file gets a descriptive name.
- Tools that require their own file name or location follow the tool.
- Aggregation pipelines are written inline in the function that uses them and are never shared.

## 6. Request Lifecycle

Example: `PATCH /api/v1/<entities>/:id`

```
route
  → protect                      (access token, active account → req.user)
  → restrictTo(...roles)         (role check)
  → validation(schema, "params") (→ req.validatedParams)
  → validation(schema, "body")   (→ req.validatedBody)
  → controller (catchAsync)
      → service                  (business rules, database queries)
          → Prisma
      ← sendResponse(res, statusCode, { status, message, data })
  any thrown error → next(err) → global error handler
```

See [requestLifecycle.md](./requestLifecycle.md) for each step in detail.

## 7. Responses and Errors

Every response, success or failure, has the same shape:

```json
{ "status": "success" | "fail" | "error", "message": "string", "data": unknown }
```

- `status` is `"success"` for 2xx, `"fail"` for 4xx and `"error"` for 5xx.
- `data` is an object with named keys, or `null` — never a bare array or value.
- A looked-up or included record is returned under `<name>Details`, taken from the id field that points to it. `sendResponse` then leaves out that id field (`<name>Id` or `<name>Ids`), so the client reads `<name>Details.id`. Stored fields, request bodies and query parameters keep the ids.

Expected errors are thrown as `AppError` (status code, message, optional `data`) from any layer. The global error handler turns every error into the response shape:

| Error                                | Response                                     |
| ------------------------------------ | -------------------------------------------- |
| `AppError`                           | Sent as-is                                   |
| Prisma `P2002` (unique constraint)   | 400                                          |
| Prisma `P2025` (record not found)    | 404                                          |
| Prisma `P2014` (record still in use) | 400                                          |
| Prisma `P2023` (malformed id)        | 400                                          |
| Malformed JSON body                  | 400                                          |
| Body over the size limit             | 413                                          |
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

- Every service, controller and util function has the one-line `// FUNCTION:` comment above it.
- Return types are inferred from the query. Never use `Promise<any>`.
- Sensitive fields are excluded in the query itself (`omit`). `aggregateRaw` does not apply `omit`, so a pipeline removes them with `$project`.
- A missing record: `findUnique` returns `null` and the service throws a 404; `update` and `delete` throw `P2025`.
- A delete service blocks deleting a record that still has children. An update service blocks a change that would cause a problem for those children.

## 9. Data Layer

### Schema

- All models live in `prisma/schema.prisma`, each under its own section header with its own enums and types, prefixed with the model name.
- Ids are MongoDB ObjectIds mapped to `id`. A stored reference ends in `Id`, or `Ids` for a list.
- Every model has `createdAt` and `updatedAt`.
- Model names are singular PascalCase; collection names are plural camelCase.
- The child stores the parent's id. MongoDB has no foreign keys, so Prisma enforces relations (`relationMode = "prisma"`, `onDelete: Restrict`).
- Money is stored as a whole number in the smallest unit.
- The schema enforces types, required fields, uniqueness and defaults; everything else is validated with Zod.
- One shared Prisma Client is used by the whole app.

### Queries

- Simple CRUD uses only Prisma queries that work on both MongoDB and PostgreSQL.
- Optional fields are written as `null` on create, because MongoDB treats a missing field and `null` differently.
- Complex queries use `aggregateRaw`. Pipelines use the database collection and field names, pass ids as `{ $oid }` and dates as `{ $date }`, and return MongoDB Extended JSON that must be converted.

### List endpoints

`APIFeatures` builds the pipeline for paginated lists (`filter()`, `filterIn()`, `search()`, `sort()`, `projection()`, `addStages()`, `paginate()`, `exec()`) and converts the result. It sorts newest first unless another default is chained with `sort()`. The pagination details are returned inside `data` next to the list.

### Aggregation list filters and stage order

- First build the required `basePipeline` inside the service function (an empty array if no stages are needed), adding each conditional stage with its own `if` statement. Then use the `APIFeatures` methods (`filter()`, `filterIn()`, `search()`, `sort()`, `projection()`, and `paginate()`) wherever they cover the list behavior. Do not reimplement a supported method with manual stages. `filter()` matches a field against one value; `filterIn()` matches it against any value of a list in the query.
- If a filter or search depends on a field from a related collection, put the required `$lookup` (and any required `$unwind` or field-shaping stages) in `basePipeline`, before constructing `APIFeatures`. Then call `.filter()` or `.search()` so its `$match` runs after the lookup.
- If a lookup is only needed to attach related data to the response, add it after filtering and searching. This avoids doing lookups for documents already excluded by those stages.
- Use `addStages()` only as a last resort: when the required aggregation operation or stage ordering cannot be handled by `basePipeline` together with the existing `APIFeatures` methods. It appends stages exactly where it is chained, so order matters; do not use it as a replacement for a supported helper method.

## 10. Configuration

- Environment variables are loaded and validated once at startup by `src/lib/env.ts`. There are no default values.
- The rest of the app reads the typed `env` object, never `process.env`.
- The Prisma CLI configuration reads the database URL from the same place.

## 11. Data Migrations

MongoDB has no Prisma Migrate, so two tools are used:

- `prisma db push` changes the structure (collections and indexes). It never changes existing documents.
- `migrate-mongo` changes existing documents (backfilling, renaming, converting). Migrations are created from the template in `src/migrations/`, and applied ones are recorded in the database.

Run the data migration first, then `db push`.

## 12. Scripts

| Script                                                              | Purpose                                |
| ------------------------------------------------------------------- | -------------------------------------- |
| `dev`                                                               | Lint, then run the server in watch     |
| `build`                                                             | Compile `src/` to `dist/`              |
| `start`                                                             | Run the compiled build                 |
| `typecheck`                                                         | Type-check without emitting            |
| `lint` / `lint:fix`                                                 | Run ESLint / auto-fix                  |
| `db:push`                                                           | Sync the Prisma schema to the database |
| `prisma:generate`                                                   | Regenerate the Prisma Client           |
| `migrate:create` / `migrate:up` / `migrate:down` / `migrate:status` | Data migrations                        |

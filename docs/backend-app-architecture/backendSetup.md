# Backend Setup Steps (Node.js + Express + TypeScript + Mongoose)

This document records, step by step, how this backend was set up with Node.js, Express, TypeScript, Mongoose and MongoDB.

## Step 1: Create `package.json` and `package-lock.json`

**Action:** Initialize the project to manage dependencies and scripts.

**Details:**
`package.json` tracks the project's dependencies, their versions, and the scripts used to run, build and lint the app. `package-lock.json` records the exact installed version of every dependency, so every machine and deployment installs the same versions. Both files must be committed to git.

**Commands to run:**

```bash
npm init -y
# clean up package.json as described below, then:
npm install
```

`npm init -y` accepts all defaults. `npm install` then creates `package-lock.json`.

**Cleanup after `npm init`:**

- `"private": true`: prevents the project from being published to the npm registry by accident.
- `"type": "commonjs"`: set explicitly, so the project does not depend on Node's default.
- `"engines": { "node": ">=24" }`: documents the minimum Node.js version. Node 24 is an LTS line.
- Remove the defaults that do not apply to a backend app: `main`, `directories`, `keywords`, `author`, `license` and the placeholder `test` script.

**Resulting `package.json`:**

```json
{
  "name": "hg-ops-be-mongoose",
  "version": "1.0.0",
  "description": "",
  "private": true,
  "type": "commonjs",
  "engines": {
    "node": ">=24"
  },
  "scripts": {}
}
```

If the project becomes a git repository with a remote, `npm` can also hold `repository`, `bugs` and `homepage` fields. Keep them.

**Import style:**

- Source files use `import` / `export` syntax. TypeScript compiles it to CommonJS because of `"type": "commonjs"`.
- Imports are relative (`./app`, `../utils/appError`), with no `.js` extension.
- No import aliases (such as `@src/*`) are used.

## Step 2: TypeScript Setup

**Action:** Install TypeScript, Node.js type definitions and a development runner, then create `tsconfig.json`.

**Details:**

- `typescript`: the compiler (`tsc`), used for type checking and for building `src/` into `dist/` for production.
- `@types/node`: type definitions for Node.js built-in modules. Its major version matches the Node.js version in `engines` (Node 24 → `^24`).
- `tsx`: runs TypeScript directly in development and restarts on file changes (`tsx watch`). It does **not** type-check, so type checking runs separately with `tsc --noEmit`.

**Why TypeScript 6.0 and not 7:**
`typescript-eslint` (used for linting) supports only `typescript >=4.8.4 <6.1.0` (checked with `typescript-eslint` 8.74.0). So TypeScript is pinned with `~6.0.3`, which allows patch updates only. Before upgrading, check the supported range:

```bash
npm view typescript-eslint peerDependencies
```

**Commands to run:**

```bash
npm install -D typescript@~6.0.3 @types/node@^24 tsx
```

**Versions installed:** `typescript` 6.0.3, `@types/node` 24.19.4, `tsx` 4.23.15.

**`tsconfig.json`:**

```json
{
  "compilerOptions": {
    "target": "es2024",
    "module": "nodenext",
    "moduleResolution": "nodenext",
    "rootDir": "./src",
    "outDir": "./dist",
    "types": ["node"],
    "strict": true,
    "esModuleInterop": true,
    "isolatedModules": true,
    "forceConsistentCasingInFileNames": true,
    "skipLibCheck": true,
    "sourceMap": true
  },
  "include": ["src/**/*"]
}
```

Why these options:

- `target: "es2024"`: Node 24 supports it natively, so nothing is down-levelled.
- `module` / `moduleResolution: "nodenext"`: follows Node's real module rules. Because `package.json` has `"type": "commonjs"`, the output is CommonJS and relative imports need no file extension.
- `types: ["node"]`: TypeScript 6 no longer loads every `@types/*` package automatically, so Node types are listed explicitly.
- `isolatedModules: true`: needed for safe per-file transpiling, which is how `tsx` works.
- `sourceMap: true`: writes source maps next to the compiled files, which map them back to the `.ts` lines. Node uses them in stack traces only when started with `--enable-source-maps`.

**Scripts added to `package.json`:**

```json
"scripts": {
  "dev": "tsx watch src/server.ts",
  "build": "tsc",
  "start": "node dist/server.js",
  "typecheck": "tsc --noEmit"
}
```

- `dev`: runs the server and restarts on every file change.
- `build`: type-checks and compiles `src/` to `dist/`.
- `start`: runs the compiled build.
- `typecheck`: type-checks without writing files.

**Verify:**

```bash
npm run typecheck
```

## Step 3: Prettier and the Format Hook

**Action:** Install Prettier, and add a Claude Code hook that formats every file Claude writes or edits.

**Details:**
Prettier formats code and documents. It uses its default style, so there is no config file.

**Commands to run:**

```bash
npm install -D prettier@^3.10.2
```

**Version installed:** `prettier` 3.10.2.

**`.claude/settings.json`:** registers the hook to run after the `Write` and `Edit` tools.

```json
{
  "hooks": {
    "PostToolUse": [
      {
        "matcher": "Write|Edit",
        "hooks": [
          {
            "type": "command",
            "command": "node \"$CLAUDE_PROJECT_DIR/.claude/format-hook.cjs\"",
            "timeout": 30
          }
        ]
      }
    ]
  }
}
```

**`.claude/format-hook.cjs`:** runs the project's Prettier on the changed file.

- Only files inside the project are formatted.
- File types Prettier does not support (such as `.env`) are skipped.
- Files listed in `.gitignore` or `.prettierignore` are skipped.
- A formatting failure (such as a syntax error) is reported back to Claude.

The hook covers only the `Write` and `Edit` tools. Files changed by hand or by a command are formatted with:

```bash
npx prettier --write <files>
```

## Step 4: Express and a Basic Server

**Action:** Install Express, and split the app into `app.ts` (Express logic) and `server.ts` (server logic).

**Commands to run:**

```bash
npm install express@^5.3.0
npm install -D @types/express@^5.0.6
```

**Versions installed:** `express` 5.3.0, `@types/express` 5.0.6.

**`src/app.ts`** builds and exports the Express app only. It never calls `listen()`, so the app can be imported on its own (for example, in tests).

```ts
import express, { type Request, type Response } from "express";

const app = express();

// Body parser: reads JSON request bodies into req.body
app.use(express.json());

app.get("/", (_req: Request, res: Response) => {
  res.status(200).json({
    status: "success",
    message: "Welcome to the API",
    data: null,
  });
});

export default app;
```

**`src/server.ts`** imports the app and starts listening (default port `5000`).

```ts
import app from "./app";

// Temporary: environment variables move to a validated src/lib/env.ts later
const PORT = Number(process.env.PORT) || 5000;

// Express 5 calls this callback on success and also on a listen error
// (e.g. port already in use), so the error is checked first
app.listen(PORT, (error) => {
  if (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }

  console.log(`Server is running on port ${PORT}`);
});
```

- The error check inside the callback matters: without it, a taken port still logs "Server is running".
- Reading `process.env.PORT` directly is temporary. The `.env` file is not loaded yet.

**Run:**

```bash
npm run dev
```

`http://localhost:5000/` returns:

```json
{ "status": "success", "message": "Welcome to the API", "data": null }
```

This welcome route was later replaced by `GET /health` (Step 12).

## Step 5: Environment Variables

**Action:** Load `.env` with `dotenv`, validate every variable with `zod` in `src/lib/env.ts`, and use the typed `env` object in the app.

**Flow:** `.env` → `src/lib/env.ts` (Zod validation) → the app imports `env`.

**Commands to run:**

```bash
npm install zod@^4.6.7 dotenv@^18.0.10
```

**Versions installed:** `zod` 4.6.7, `dotenv` 18.0.10.

**Rules:**

- Every variable is defined in the one schema in `src/lib/env.ts`.
- The rest of the app imports `env` and never reads `process.env`.
- The schema has no default values.
- A missing or invalid variable throws at startup and lists every bad variable:

```
Error: Invalid environment variables:
✖ Invalid input: expected number, received NaN
  → at PORT
✖ Must start with mongodb:// or mongodb+srv://
  → at DATABASE_URL
```

- A missing `.env` file is not an error, because production usually provides variables directly. Variables already set in the real environment are not overwritten by `.env`.
- `.env` is listed in `.gitignore` and is never committed.
- Environment variables are strings, so numbers use `z.coerce.number()`.

**Variables:**

| Variable                   | Rule                                                        |
| -------------------------- | ----------------------------------------------------------- |
| `NODE_ENV`                 | `development`, `production` or `test`                       |
| `PORT`                     | Whole number, 1 to 65535                                    |
| `APP_NAME`                 | Not empty                                                   |
| `DATABASE_URL`             | Starts with `mongodb://` or `mongodb+srv://`                |
| `FRONTEND_URL`             | A URL, without a trailing slash (not checked by the schema) |
| `JWT_ACCESS_SECRET`        | At least 32 characters                                      |
| `JWT_REFRESH_SECRET`       | At least 32 characters                                      |
| `ACCESS_TOKEN_EXPIRES_IN`  | Duration such as `15m`, `12h` or `7d`                       |
| `REFRESH_TOKEN_EXPIRES_IN` | Duration such as `15m`, `12h` or `7d`                       |
| `SMTP_HOST`                | Not empty                                                   |
| `SMTP_PORT`                | Whole number, 1 to 65535                                    |
| `SMTP_USER`                | Not empty                                                   |
| `SMTP_PASS`                | Not empty                                                   |
| `EMAIL_FROM`               | Not empty                                                   |

Include the database name in the `DATABASE_URL` path.

**`src/server.ts`** imports `./lib/env` first, so validation runs before anything else, and listens on `env.PORT`. This replaces the temporary `process.env.PORT` line from Step 4:

```ts
// Imported first, so invalid environment variables stop the app before anything else
import { env } from "./lib/env";
import app from "./app";

app.listen(env.PORT, (error) => {
  if (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }

  console.log(`Server is running on port ${env.PORT}`);
});
```

Every new variable is added to the schema, to `.env` and to the production environment.

## Step 6: Request Logging and ESLint

### Request logging (`morgan`)

**Commands to run:**

```bash
npm install morgan@^1.12.1
npm install -D @types/morgan@^1.9.10
```

Added in `src/app.ts` as the first middleware, so every request is logged:

```ts
import morgan from "morgan";
import { env } from "./lib/env";

// Short colored output in development, Apache "combined" format everywhere else
app.use(morgan(env.NODE_ENV === "development" ? "dev" : "combined"));
```

### ESLint

ESLint finds bugs and code-quality problems such as unused variables and imports. It does not format code (Prettier) or replace type checking (`tsc --noEmit`).

**Commands to run:**

```bash
npm install -D eslint@^10.16.0 @eslint/js@^10.0.1 typescript-eslint@^8.74.0
```

**Versions installed:** `eslint` 10.16.0, `@eslint/js` 10.0.1, `typescript-eslint` 8.74.0, `morgan` 1.12.1, `@types/morgan` 1.9.10.

**`eslint.config.mjs`** (flat config; `.mjs` allows `import` syntax in a CommonJS project):

- Ignores `dist/`, `node_modules/`, `initial-project-files/` and `.claude/`.
- Applies ESLint's recommended rules to all files.
- Applies type-aware `typescript-eslint` rules to `.ts` files, using `tsconfig.json`.

| Rule                      | Level   | Reports                                        |
| ------------------------- | ------- | ---------------------------------------------- |
| `no-unused-vars`          | Warning | Unused variables, imports and arguments        |
| `consistent-type-imports` | Warning | Type-only imports without `import type`        |
| `no-explicit-any`         | Warning | Use of `any`                                   |
| `no-floating-promises`    | Error   | A promise that is not awaited or handled       |
| `no-misused-promises`     | Error   | An async function where a sync one is expected |
| `eqeqeq`                  | Error   | `==` or `!=`                                   |

Prefix a name with `_` to mark it as intentionally unused (for example `_req`).

**Scripts in `package.json`:**

```json
"dev": "eslint . && tsx watch src/server.ts",
"lint": "eslint .",
"lint:fix": "eslint . --fix"
```

**When problems are shown:**

- While typing: in the editor, with the VS Code **ESLint** extension (`dbaeumer.vscode-eslint`).
- When `npm run dev` starts: warnings are printed, and errors stop the server from starting. Lint does not run again on later file changes in the same session.
- On demand: `npm run lint`.

## Step 7: Database Connection (Mongoose)

**Action:** Connect to MongoDB with Mongoose before the server starts listening.

**Commands to run:**

```bash
npm install mongoose@^9.13.2
```

**Version installed:** `mongoose` 9.13.2. It ships its own TypeScript types.

The connection string is `DATABASE_URL` (see Step 5), including the database name.

**`src/lib/db.ts`** opens the one shared connection used by every model:

```ts
import dns from "node:dns";
import mongoose from "mongoose";
import { env } from "./env";

if (env.NODE_ENV === "development" && dns.getServers().join() === "127.0.0.1") {
  dns.setServers(["1.1.1.1", "8.8.8.8"]);
}

export const connectDB = async (): Promise<void> => {
  const { connection } = await mongoose.connect(env.DATABASE_URL);

  // Only the host and database name: the connection string holds the password
  console.log(`MongoDB connected: ${connection.host}/${connection.name}`);
};
```

**`src/server.ts`** connects first, and exits if the connection fails:

```ts
// Imported first, so invalid environment variables stop the app before anything else
import { env } from "./lib/env";
import { connectDB } from "./lib/db";
import app from "./app";

const startServer = async (): Promise<void> => {
  await connectDB();

  app.listen(env.PORT, (error) => {
    if (error) {
      console.error("Failed to start server:", error);
      process.exit(1);
    }

    console.log(`Server (${env.APP_NAME}) is running on port ${env.PORT}`);
  });
};

startServer().catch((error: unknown) => {
  console.error("Failed to start the application:", error);
  process.exit(1);
});
```

**Output of `npm run dev`:**

```
MongoDB connected: <cluster host>/<database name>
Server (<APP_NAME>) is running on port 5000
```

**`querySrv ECONNREFUSED`:** a `mongodb+srv://` URL needs a DNS SRV lookup, done by Node's own resolver. On some Windows setups that resolver points at `127.0.0.1`, where nothing answers. The `dns.setServers` block in `db.ts` switches to public DNS servers only in that case, and only when `NODE_ENV` is `development`. Check what Node uses with:

```bash
node -p "require('node:dns').getServers()"
```

## Step 8: Data Models

**Action:** Define Mongoose models in `src/models/`, one file per entity, named `<entity>Model.ts`.

**`src/models/userModel.ts`** (a dummy model with two fields, to be replaced by the real User model):

```ts
import { model, Schema } from "mongoose";

const userSchema = new Schema(
  {
    fullName: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
  },
  // Adds createdAt and updatedAt. _id is added by Mongoose; __v is turned off in src/lib/db.ts.
  { timestamps: true },
);

// Third argument: the collection name
const UserModel = model("User", userSchema, "users");

export default UserModel;
```

- Mongoose infers the TypeScript type from the schema, so no separate interface is written.
- Every document has `_id`, `createdAt` and `updatedAt`. Mongoose's `__v` version field is turned off for every model (Step 13).

## Step 9: CRUD and the Request Lifecycle

**Action:** Add the shared building blocks, then build each feature with the same layers.

```
Request
  → route
  → validation middleware (Zod)      fail → AppError 400 ─┐
  → controller (catchAsync)                               │
  → service (Mongoose queries)       throws AppError ─────┤
  ← sendResponse(res, status, { status, message, data })  │
                                     global error handler ◄┘
```

Every response has the shape `{ "status": "success" | "fail" | "error", "message": string, "data": unknown }`.

**Shared files:**

| File                                 | Purpose                                                     |
| ------------------------------------ | ----------------------------------------------------------- |
| `src/utils/appError.ts`              | Expected error with a status code                           |
| `src/utils/catchAsync.ts`            | Forwards errors from async controllers to the error handler |
| `src/utils/sendResponse.ts`          | Sends every response in the standard shape                  |
| `src/middlewares/validation.ts`      | Validates `body`, `query` or `params` into `req.validated*` |
| `src/controllers/errorController.ts` | Global error handler                                        |
| `src/types/commonType.ts`            | Types shared by all features                                |
| `src/types/expressTypes.d.ts`        | Adds `validatedBody` / `validatedQuery` / `validatedParams` |

**Files for each feature** (example: `user`):

| File                                | Responsibility                                             |
| ----------------------------------- | ---------------------------------------------------------- |
| `src/models/userModel.ts`           | Mongoose schema and model                                  |
| `src/validations/userValidation.ts` | Zod schemas; unknown fields are rejected                   |
| `src/types/userType.ts`             | Types inferred from the Zod schemas                        |
| `src/services/userService.ts`       | Business rules and the only place that uses the model      |
| `src/controllers/userController.ts` | Reads validated input, calls a service, sends the response |
| `src/routes/userRoute.ts`           | Method and path → validation → controller                  |

The router is mounted in `src/app.ts`, followed by the catch-all 404 handler and then the global error handler, which is always last.

**Error mapping:**

| Error                           | Response                          |
| ------------------------------- | --------------------------------- |
| `AppError`                      | Sent as-is                        |
| Mongoose `CastError`            | 400                               |
| Mongoose `ValidationError`      | 400 with per-field messages       |
| MongoDB duplicate key (`11000`) | 400                               |
| Malformed JSON body             | 400                               |
| Body over the size limit        | 413                               |
| Malformed URL (`URIError`)      | 400                               |
| Anything else                   | 500, generic message, logged only |

**Mongoose notes:**

- `findById` and the `findByIdAnd...` methods return `null` for a missing record, so the service throws the 404.
- Updates pass `runValidators: true`, because Mongoose skips schema rules on updates by default.
- `returnDocument: "after"` returns the updated document.

**User endpoints:**

| Api | Method | Path                | Success          |
| --- | ------ | ------------------- | ---------------- |
| 1   | POST   | `/api/v1/users`     | 201, `{ user }`  |
| 2   | GET    | `/api/v1/users`     | 200, `{ users }` |
| 3   | GET    | `/api/v1/users/:id` | 200, `{ user }`  |
| 4   | PATCH  | `/api/v1/users/:id` | 200, `{ user }`  |
| 5   | DELETE | `/api/v1/users/:id` | 200, `null`      |

## Step 10: Security

**Action:** Add security headers, CORS, rate limiting, a body size limit and input sanitizing.

**Commands to run:**

```bash
npm install helmet@^8.3.0 cors@^2.8.6 express-rate-limit@^8.7.5 express-mongo-sanitize@^2.2.0 xss@^1.0.17
npm install -D @types/cors@^2.8.19
```

**Package choices (Express 5):**

| Package                  | Used                  | Why                                                                                       |
| ------------------------ | --------------------- | ----------------------------------------------------------------------------------------- |
| `helmet`                 | Yes                   | Security headers; removes `X-Powered-By`                                                  |
| `cors`                   | Yes                   | Only the origins in `src/constants/originConstant.ts` may call the API from a browser     |
| `express-rate-limit`     | Yes                   | Limits requests per IP                                                                    |
| `express-mongo-sanitize` | Its `sanitize()` only | Its middleware assigns to `req.query`, which fails on Express 5                           |
| `xss`                    | Yes                   | Maintained HTML escaper                                                                   |
| `xss-clean`              | No                    | Deprecated                                                                                |
| `hpp`                    | No                    | Changes `req.query` in place, which has no effect on Express 5; Zod rejects repeated keys |

**Order in `src/app.ts`:** `trust proxy` → `morgan` → `helmet` → `cors` → rate limiter (`/api` only) → `express.json({ limit: "10kb" })` → `sanitize` → routes → 404 → global error handler.

- **`trust proxy`** is set to `1`, so behind one proxy the rate limiter sees the client's real IP.
- **`src/middlewares/sanitize.ts`** removes keys starting with `$` or containing `.` from `body`, `params` and `query`, and escapes HTML in every string. Headers are not sanitized.
- **Allowed origins** live in `ALLOWED_ORIGINS` in `src/constants/originConstant.ts`, starting with the origin of `FRONTEND_URL`. CORS allows credentials, so cookies can be sent.

**Responses:**

| Case                                         | Response                                                              |
| -------------------------------------------- | --------------------------------------------------------------------- |
| More than 500 `/api` requests per 30 minutes | 429, "Too many requests from this IP, please try again in 30 minutes" |
| Body larger than 10kb                        | 413, "Request body is too large"                                      |
| `<script>` in a string                       | Stored escaped as `&lt;script&gt;`                                    |
| `{ "$ne": null }` in the body                | `$ne` removed before validation                                       |
| Browser request from an origin not allowed   | No CORS headers, so the browser blocks the response                   |

**Notes:**

- CORS is enforced by browsers only. Tools such as Postman and `curl` are not blocked by it; the origin check added in Step 17 is.
- Escaping changes stored text: every `<` and `>` in any string, including passwords, is stored escaped.
- Production must be served over HTTPS, usually by the hosting platform.

## Step 11: Process Safety Nets and Graceful Shutdown

**Action:** Handle process-level errors and stop signals in `src/server.ts`, and close the database connection on shutdown.

**`src/lib/db.ts`** gains `disconnectDB()`, which calls `mongoose.disconnect()`.

**`src/server.ts`** registers, before connecting:

| Event                | What happens                                                       | Exit code |
| -------------------- | ------------------------------------------------------------------ | --------- |
| `uncaughtException`  | Logged, exits **immediately** because the process state is unknown | 1         |
| `unhandledRejection` | Logged, then graceful shutdown                                     | 1         |
| `SIGINT` (Ctrl+C)    | Graceful shutdown                                                  | 0         |
| `SIGTERM`            | Graceful shutdown (sent by hosting platforms and Docker)           | 0         |

**Graceful shutdown** (`shutdown(exitCode)`):

1. Stops accepting new requests (`server.close`) and lets in-flight requests finish.
2. Disconnects from the database. A failed disconnect is logged and the exit still happens.
3. Exits with the given code.

- A timer forces an exit with code 1 after 10 seconds, so a request that never finishes cannot block the exit.
- A second signal or error during a shutdown is ignored.
- A failed startup (e.g. database unreachable) also goes through `shutdown(1)`.
- Errors inside requests never reach these handlers: `catchAsync` and the global error handler deal with them.

**Malformed URLs:** the global error handler also maps a `URIError` (broken percent-encoding in a path parameter, thrown by the router) to `400` "The URL contains invalid characters", instead of a generic 500.

## Step 12: Health Check

**Action:** Replace the `GET /` welcome route with a `GET /health` route for uptime monitors and the hosting platform.

**`src/app.ts`**, registered right after CORS:

```ts
app.get("/health", (_req: Request, res: Response) => {
  sendResponse(res, 200, {
    status: "success",
    message: "Server is healthy",
    data: null,
  });
});
```

- It is outside `/api`, so it is not rate limited.
- `GET /` now returns the standard 404 from the catch-all handler.
- It reports that the server process answers requests. It does not check the database connection.

## Step 13: No `__v` Field

**Action:** Turn off Mongoose's `__v` version field for every model with one global plugin in `src/lib/db.ts`.

```ts
mongoose.plugin((schema) => {
  schema.set("versionKey", false);
});
```

- Mongoose has no global option for this, so a plugin is used.
- A global plugin applies only to models created **after** it is registered. `src/app.ts` imports `src/lib/db.ts` first, before the routers load the models (see Step 36). Any other entry point (a script or a migration) must also import `src/lib/db.ts` before a model.
- Schemas never set `versionKey` themselves.
- Documents saved earlier keep their `__v` until a data migration removes it.

## Step 14: Real User Model

**Action:** Remove the dummy user CRUD from Step 9 and the dummy model from Step 8, and add the real User model with no APIs yet.

- Removed: `src/routes/userRoute.ts`, `src/controllers/userController.ts`, `src/services/userService.ts`, `src/validations/userValidation.ts` and the `/api/v1/users` router in `src/app.ts`. The shared building blocks from Step 9 stay.
- **`src/models/userModel.ts`**: the fields of the old Prisma `User` model, stored in the `users` collection.
- **`src/constants/userConstant.ts`**: `USER_ROLES`, `USER_ACCOUNT_STATUSES` and `USER_HOURLY_RATE_CHANGE_TYPES`.
- **`src/types/userType.ts`**: `User` and `UserDocument`, inferred from the model.

**Differences from the Prisma model:**

| Topic                          | Mongoose model                                                                                        |
| ------------------------------ | ----------------------------------------------------------------------------------------------------- |
| `role`                         | Required, with no default. Prisma defaulted it to `administrator`                                     |
| Unique email and employee ID   | Partial unique indexes, applied only when the value is set. Prisma had none; only the service checked |
| One wallboard user             | A partial unique index on `role` for `wallboard`. Prisma had none; only the service checked           |
| Secret hashes                  | `select: false`, so a query returns them only when asked for with `select("+field")`                  |
| Whole-pence amounts            | `Schema.Types.Int32`, which rejects a number that is not whole                                        |
| Rate history entries           | Embedded with `_id: false`, so they are stored like Prisma's composite type                           |
| `companyId`, `changedByUserId` | ObjectIds with `ref`, so they can be populated                                                        |

The role rules (which roles need a company, can have an hourly rate or can be an inspector) are not in the schema. They are enforced by the service, as before.

## Step 15: Authentication APIs

**Action:** Port the auth APIs of the old backend: admin signup, sign-in, token rotation, logout and current user.

**Commands to run:**

```bash
npm install bcrypt@^6.0.0 jsonwebtoken@^9.0.3 cookie-parser@^1.4.7
npm install -D @types/bcrypt@^6.0.0 @types/jsonwebtoken@^9.0.10 @types/cookie-parser@^1.4.10
```

**Versions installed:** `bcrypt` 6.0.0, `jsonwebtoken` 9.0.3, `cookie-parser` 1.4.7, `@types/bcrypt` 6.0.0, `@types/jsonwebtoken` 9.0.10, `@types/cookie-parser` 1.4.10. These are the packages the old backend uses.

**How it works:**

- Sign-in issues a short-lived access token and a long-lived refresh token (JWT), sent as httpOnly cookies. Their lifetimes come from `ACCESS_TOKEN_EXPIRES_IN` and `REFRESH_TOKEN_EXPIRES_IN`.
- Passwords, PINs and access codes are hashed with `bcrypt`. The refresh token is stored as a SHA-256 hash, so a database leak cannot be replayed.
- `cookieParser()` is registered in `src/app.ts` after the body parser.
- `protect` (`src/middlewares/authMiddleware.ts`) guards routes that need a signed-in user.
- Rotating the refresh token replaces the stored hash. Reusing an old refresh token revokes the session.

**Endpoints:**

| Api | Method | Path                        | Notes                                                  |
| --- | ------ | --------------------------- | ------------------------------------------------------ |
| 1   | POST   | `/api/v1/auth/signup/admin` | Refused with 403 when `NODE_ENV` is `production`       |
| 2   | POST   | `/api/v1/auth/signin`       | Office, field, roofing tablet or wallboard credentials |
| 3   | POST   | `/api/v1/auth/rotate-token` | Uses the `refreshToken` cookie                         |
| 4   | POST   | `/api/v1/auth/logout`       | Always 200                                             |
| 5   | GET    | `/api/v1/auth/me`           | Requires `protect`                                     |

**Differences from the old backend:**

- The admin signup route is commented out in `src/routes/authRoute.ts`, as in the old backend. When enabled, it works only outside production.
- No audit log entries are written for sign-in, sign-out and session ends, because the audit log is not ported yet (added in Step 16).
- The user's company is returned under `companyDetails` through a virtual on the User schema (Step 8).

**Testing with Postman:** import `postman.json` from the project root. Sign-in stores the cookies in Postman's cookie jar, which sends them with every later request to the same host.

## Step 16: Audit Logs

**Action:** Add the audit log model and record the auth events the old backend records.

**Files:**

- **`src/models/auditLogModel.ts`**: stored in the `auditLogs` collection, with `actorUserId` (null for system actions), `area`, `action`, `description` and `createdAt`. Entries are never edited, so there is no `updatedAt`. The actor is returned under `actorUserDetails` through a virtual.
- **`src/constants/auditLogConstant.ts`**: `AUDIT_LOG_AREAS`, the parts of the app a log can belong to. It holds only `auth` for now and grows with each new resource.
- **`src/types/auditLogType.ts`**: `AuditLog` and `AuditLogDocument` (inferred), `AuditLogArea` and `CreateAuditLogData`.
- **`src/services/auditLogService.ts`**: `createAuditLogService`. A failed write is logged as `AUDIT LOG NOT SAVED:` and never fails the request.
- **`src/utils/userUtil.ts`**: `getUserAuditLabel`, which names a user as `Full Name (email or employee ID)`.

**Events recorded**, the same as the old backend:

| Where                | Action       | Description                                             | When                                   |
| -------------------- | ------------ | ------------------------------------------------------- | -------------------------------------- |
| `signin` controller  | `Signed in`  | `<user> signed in`                                      | Every successful sign-in               |
| `logout` controller  | `Signed out` | `<user> signed out`                                     | Only when a session was really ended   |
| `protect` middleware | `Signed out` | `<user> was signed out because the account is inactive` | Only when a stored session was revoked |

`logoutService` and `endSessionIfAccountInactiveService` return the signed-out user (or `null`), so the same session is never logged twice.

**Not ported yet:** the audit log list and CSV export APIs. They need the paginated list helper (`APIFeatures`) and the role check (`restrictTo`).

## Step 17: Origin Check

**Action:** Port the old backend's `originMiddleware`, so only requests from an allowed origin reach the API.

**Why:** the auth cookies are sent cross-site in production (`SameSite=None`). Without this check, another website could make a signed-in user's browser send a simple request, such as `POST /api/v1/auth/logout`, which CORS does not block.

**`src/middlewares/originMiddleware.ts`:**

- Reads the origin from the `Origin` header, or from `Referer` when `Origin` is missing.
- Rejects a missing, unreadable or unlisted origin with `403` "Request origin is not allowed".
- Uses the same `ALLOWED_ORIGINS` list as CORS (`src/constants/originConstant.ts`).

**Order in `src/app.ts`:** after CORS and `GET /health`, before the rate limiter. So the health check needs no `Origin`, and rejected requests do not count toward the rate limit.

**Postman and `curl`:** every `/api` request must send `Origin` set to an allowed origin. `postman.json` sends `Origin: {{frontendOrigin}}`; keep that collection variable equal to the origin of `FRONTEND_URL`. With `curl`, add `-H "Origin: http://localhost:5173"`.

## Step 18: Lists, Roles and the Audit Log APIs

**Action:** Port the list helper (`APIFeatures`), the role check (`restrictTo`), the ObjectId query conversion and the id removal in `sendResponse`, then the two audit log APIs. No new packages.

**Shared pieces:**

| File                                         | What it does                                                                                    |
| -------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| `src/utils/apiFeatures.ts`                   | Builds and runs a list pipeline with `Model.aggregate`: filter, search, sort, projection, pages |
| `src/middlewares/authMiddleware.ts`          | Adds `restrictTo(...roles)` next to `protect`                                                   |
| `src/middlewares/mongoObjectIdMiddleware.ts` | `mongoObjectIdQuery(fields)`: converts validated query ids to ObjectIds                         |
| `src/utils/commonUtil.ts`                    | `removeLookedUpIds` (used by `sendResponse`) and `escapeRegex` (used by `APIFeatures`)          |
| `src/types/commonType.ts`                    | `Pagination`, `BaseListQuery` and `FacetResult`                                                 |

**Differences from the old `APIFeatures`:**

- It runs `Model.aggregate` instead of Prisma's `aggregateRaw`, so results need no Extended JSON conversion and keep `_id`.
- Every sort also sorts by `_id`, so pages stay stable when many documents share the sort value.
- `mongoObjectIdQuery` converts to real ObjectIds instead of `{ $oid }`.

**Audit log APIs** (administrators only):

| Api | Method | Path                        | Notes                                                                                     |
| --- | ------ | --------------------------- | ----------------------------------------------------------------------------------------- |
| 1   | GET    | `/api/v1/audit-logs`        | Paginated. Query: `search`, `area`, `actorUserId`, `page`, `limit`, `sortBy`, `sortOrder` |
| 2   | GET    | `/api/v1/audit-logs/export` | Streams every log, oldest first, as `audit-logs.csv`                                      |

- The list looks up the actor (`actorUserDetails`, without secret fields) only after filtering and searching. The old backend looked it up first; the results are the same.
- The export reads 1,000 logs per batch, ordered by `createdAt` and `_id`, so memory stays bounded. Values starting with `=`, `+`, `-` or `@` get a leading `'`, so a spreadsheet does not run them as formulas. The file starts with a UTF-8 byte order mark for Excel.

## Step 19: Company APIs

**Action:** Port the four company APIs of the old backend. No new packages.

| Api | Method | Path                    | Notes                                                                        |
| --- | ------ | ----------------------- | ---------------------------------------------------------------------------- |
| 1   | POST   | `/api/v1/companies`     | Create. Name and company number must be unique                               |
| 2   | GET    | `/api/v1/companies`     | Paginated. Query: `search`, `status`, `page`, `limit`, `sortBy`, `sortOrder` |
| 3   | GET    | `/api/v1/companies/:id` | Details                                                                      |
| 4   | PATCH  | `/api/v1/companies/:id` | Update at least one field                                                    |

- Every company route requires a signed-in administrator. The old route file also had a second `router.use(protect)` with a comment saying reads were open to any role, but the first `router.use(protect, restrictTo("administrator"))` already applied to every route, so only administrators could use them. That behavior is kept, and the dead lines are not copied.
- Create and update write audit logs in the new `companies` area: "Company created" and "Company updated", naming the changed fields and the previous name after a rename.
- The search covers `registeredBusinessName`, `companyNumber` and `vatNumber`.
- `getUpdatedFieldsLabel` (`src/utils/commonUtil.ts`) and `COMPANY_FIELD_LABELS` (`src/constants/companyConstant.ts`) name the changed fields in the log.
- Optional fields that are not sent are stored as `null` by the schema defaults, and the email is stored in lowercase by the schema.

## Step 20: User APIs and Email

**Action:** Port the seven user APIs of the old backend, and the SMTP mailer that sends a new office user their password.

**Commands to run:**

```bash
npm install nodemailer@^10.6.1
npm install -D @types/nodemailer@^8.0.2
```

**Versions installed:** `nodemailer` 10.6.4, `@types/nodemailer` 8.0.2 (the old backend's major versions).

**`src/lib/mailer.ts`:** one SMTP transporter, built from `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER` and `SMTP_PASS` (port 465 uses TLS, other ports STARTTLS). Emails are sent from `EMAIL_FROM`.

**Endpoints** (administrators only):

| Api | Method | Path                                 | Notes                                                                                                                                                     |
| --- | ------ | ------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | POST   | `/api/v1/users`                      | Office user: emailed a password. Field user: PIN returned once. Wallboard: access code returned once                                                      |
| 2   | GET    | `/api/v1/users/:id`                  | With `companyDetails` and each rate change's `changedByUserDetails`                                                                                       |
| 3   | GET    | `/api/v1/users`                      | Paginated. Query: `search`, `accountStatus`, `roles` (comma separated), `companyId`, `isInspector=true`, `page`, `limit` (max 100), `sortBy`, `sortOrder` |
| 4   | PATCH  | `/api/v1/users/:id/account-status`   | Never your own                                                                                                                                            |
| 5   | PATCH  | `/api/v1/users/:id/hourly-rate`      | Field operatives only; adds a rate history entry                                                                                                          |
| 6   | PATCH  | `/api/v1/users/:id/inspector-status` | Only a scaffolding operative can be made an inspector                                                                                                     |
| 7   | GET    | `/api/v1/users/stats/overview`       | Total, active, inactive and inspector counts                                                                                                              |

- Rates are sent in pounds (`15.5`) and stored as whole pence (`1550`).
- A rate change is saved only if the user's `updatedAt` is still the one that was read, so two changes at the same moment cannot record the same previous rate: the second gets `409`.
- A failed credentials email is logged as `Failed to send credentials email:` and the user is still created, with `emailSent: false`.
- Created users are returned without the secret hash fields (`omitUserSecrets` in `src/utils/userUtil.ts`), because a created document still holds them.
- Every action writes an audit log in the new `users` area.

## Step 21: Roofing and Scaffolding Gang Setting APIs

**Action:** Port the roofing and scaffolding gang setting APIs of the old backend. No new packages. The two modules are identical apart from their names.

| Api | Method | Path                                                       | Who                | Notes                                                                         |
| --- | ------ | ---------------------------------------------------------- | ------------------ | ----------------------------------------------------------------------------- |
| 1   | POST   | `/api/v1/roofing-gang-settings`, `/api/v1/scaffolding-...` | Administrators     | Save. Creates the setting, or replaces its values when it exists. Returns 200 |
| 2   | GET    | same path                                                  | Any signed-in user | `data: null` with a message when nothing is saved yet                         |
| 3   | PATCH  | same path                                                  | Administrators     | Update at least one field. `404` when nothing is saved yet                    |

- Each setting is one document in its own collection (`roofingGangSettings`, `scaffoldingGangSettings`), with the same fields as the old backend: `maxMembersPerGang` and `understaffedThreshold` (`Int32`, at least 1, default 1), and the threshold is never more than the max.
- A unique `singletonKey` (the same fixed value in every document) allows only one document per collection. It is never returned: services leave it out with `select("-singletonKey")`.
- Save is one atomic `findOneAndUpdate` upsert on `singletonKey`. The old backend read first and then created, so two saves at the same moment could collide on the unique key.
- An update is saved only if `updatedAt` is still the one that was read, otherwise `409`. The old backend had no such check, so two updates at the same moment could leave the threshold above the max.
- Save and update write audit logs in the new `roofingGangSettings` and `scaffoldingGangSettings` areas, with the new values and, for an update, the old ones.
- Responses return `_id` where the old backend returned `id`, like every other ported API.

## Step 22: Gang APIs

**Action:** Port the six gang APIs of the old backend. No new packages.

**Endpoints** (administrators only):

| Api | Method | Path                                       | Notes                                                                                                                                                 |
| --- | ------ | ------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | POST   | `/api/v1/gangs`                            | The leader and members must fit the gang setting of the gang's type                                                                                   |
| 2   | GET    | `/api/v1/gangs`                            | Paginated. Query: `search` (gang code), `type`, `status`, `companyId`, `page`, `limit` (max 100), `sortBy`, `sortOrder`                               |
| 3   | GET    | `/api/v1/gangs/:id`                        | With `companyDetails`, `userDetails` and `coverUserDetails` on the leader and each member, and the change history as `gangMemberChangeHistoryDetails` |
| 4   | PATCH  | `/api/v1/gangs/:id/code-and-status`        | Update at least one of `gangCode` and `status`                                                                                                        |
| 5   | PATCH  | `/api/v1/gangs/:id/leader-cover`           | Mark the leader present, covered or uncovered                                                                                                         |
| 6   | PATCH  | `/api/v1/gangs/:id/member-cover/:memberId` | Same for a member. `memberId` is the member's user id                                                                                                 |

- **Models:** `src/models/gangModel.ts` (`gangs`) and `src/models/gangMemberChangeHistoryModel.ts` (`gangMemberChangeHistories`), with the same collections and fields as the old backend.
  - The leader and members are embedded in the gang. The change history is its own collection, because it grows without limit.
- **Change history in the response:** as in the old backend, every endpoint that returns one gang (create, get by ID and the three updates) carries the gang's change history as `gangMemberChangeHistoryDetails`, every entry, newest first. It is read with a second query next to the gang, like the change history of a job, and the people in each entry are filled in with `populate` through the `fromUserDetails`, `toUserDetails` and `changedByUserDetails` virtuals.
  - The people in a gang are filled in with `populate` through the `userDetails` and `coverUserDetails` virtuals on each embedded assignment. Prisma could not relate ids inside embedded types, so the old backend looked these users up by hand.
- **Cover changes:** the gang and its change history are saved in one transaction (`mongoose.connection.transaction`), which needs a replica set (MongoDB Atlas has one).
  - The gang is saved only if its `updatedAt` is still the one that was read, otherwise `409`. The old backend replaced the whole leader or member list without this check, so two cover changes at the same moment could overwrite each other.
- **Leader and member cover** share one validation schema (`updateGangCoverSchema`) and one service function (`updateGangCoverService`, called with `memberId` `null` for the leader), so the cover-person checks and the transaction are written once. The old backend repeated both. The two APIs keep their own messages and audit log actions.
- **Indexes:** a gang code is unique within its type. The change history has `{ gangId, position, fromUserId }`, used to close the open entries on every cover change, and `{ gangId, createdAt: -1 }` for reading a gang's history, newest first.
- **Audit logs:** gang actions are written in the new `gangs` area: "Gang created", "Gang updated", "Gang leader cover updated" and "Gang member cover updated".
- Responses return `_id` where the old backend returned `id`. A user that cannot join a gang is named in the error `data` as `{ _id, fullName, employeeId }`.

## Step 23: Variation Rule APIs

**Action:** Port the four variation rule APIs of the old backend. No new packages.

| Api | Method | Path                                 | Notes                                                                                                                                                  |
| --- | ------ | ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 1   | POST   | `/api/v1/variation-rules`            | Create. Administrators only                                                                                                                            |
| 2   | GET    | `/api/v1/variation-rules`            | Any signed-in user. Paginated. Query: `search` (title, description), `status`, `page`, `limit` (max 100), `sortBy` (`createdAt`, `title`), `sortOrder` |
| 3   | PATCH  | `/api/v1/variation-rules/:id`        | Update at least one of `title`, `description` and `status`. Administrators only                                                                        |
| 4   | PATCH  | `/api/v1/variation-rules/:id/status` | Change only the status. Administrators only                                                                                                            |

- **Model:** `src/models/variationRuleModel.ts` (`variationRules`), with the same collection and fields as the old backend (`title`, `description`, `status`). The old backend's migration that removed `displayOrder` is not ported: the rewrite's schema never had the field.
- **Update:** one `findByIdAndUpdate` that returns `404` when the rule is missing. The old service read the rule and then updated it in two calls.
- **Audit logs:** written in the new `variationRules` area: "Variation rule created", "Variation rule updated" (naming the changed fields, the previous title after a rename and a status change) and "Variation rule status updated".
- Responses return `_id` where the old backend returned `id`.

## Step 24: Roofing Risk Assessment APIs

**Action:** Port the four roofing risk assessment APIs of the old backend. No new packages.

| Api | Method | Path                                   | Notes                                                                                                                                                                                            |
| --- | ------ | -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 1   | POST   | `/api/v1/roofing-risk-assessments`     | Create. Administrators only                                                                                                                                                                      |
| 2   | GET    | `/api/v1/roofing-risk-assessments`     | Any signed-in user. Paginated. Query: `search` (hazard title, question text, help text), `status`, `page`, `limit` (max 100), `sortBy` (`createdAt`, `hazardTitle`, `questionText`), `sortOrder` |
| 3   | PATCH  | `/api/v1/roofing-risk-assessments/:id` | Update at least one field; `helpText: null` clears the help text. Administrators only                                                                                                            |
| 4   | DELETE | `/api/v1/roofing-risk-assessments/:id` | Permanent delete. Administrators only                                                                                                                                                            |

- **Model:** `src/models/roofingRiskAssessmentModel.ts` (`roofingRiskAssessments`), with the same collection and fields as the old backend: `hazardTitle`, `questionText`, `helpText` (default `null`), `isCritical`, `isPhotoRequired` (both default `false`) and `status`.
- **Update and delete** are each one call (`findByIdAndUpdate`, `findByIdAndDelete`) that returns `404` when the check is missing. The old backend relied on Prisma's `P2025` for a missing update and read the record before deleting it. Nothing references a check, so nothing blocks a delete.
- **Audit logs:** written in the new `roofingRiskAssessments` area: "Roofing risk assessment created", "Roofing risk assessment updated" (naming the changed fields, the previous hazard title and a status change) and "Roofing risk assessment deleted".
- Responses return `_id` where the old backend returned `id`.

## Step 25: Roofing Method Statement APIs

**Action:** Port the four roofing method statement APIs of the old backend. No new packages.

| Api | Method | Path                                    | Notes                                                                                                                                                                                                           |
| --- | ------ | --------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | POST   | `/api/v1/roofing-method-statements`     | Create. Administrators only                                                                                                                                                                                     |
| 2   | GET    | `/api/v1/roofing-method-statements`     | Any signed-in user. Paginated, sorted by `stepOrder` ascending by default. Query: `search` (title, description), `status`, `page`, `limit` (max 100), `sortBy` (`stepOrder`, `createdAt`, `title`), `sortOrder` |
| 3   | PATCH  | `/api/v1/roofing-method-statements/:id` | Update at least one field; `description: null` clears the description. Administrators only                                                                                                                      |
| 4   | DELETE | `/api/v1/roofing-method-statements/:id` | Permanent delete. Administrators only                                                                                                                                                                           |

- **Model:** `src/models/roofingMethodStatementModel.ts` (`roofingMethodStatements`), with the same collection and fields as the old backend: `stepOrder` (Int32, 1 to 1000, not unique so that steps can be reordered), `title`, `description` (default `null`) and `status`.
- **Validation:** `stepOrder` uses `z.int("Step order must be a whole number")`, as the gang settings do, so a missing, non-number or decimal value gets that message. The old backend used `z.number().int(...)`, which gave Zod's default type message for a missing or non-number value.
- **Update and delete** are each one call (`findByIdAndUpdate`, `findByIdAndDelete`) that returns `404` when the step is missing. Nothing references a step, so nothing blocks a delete.
- **Audit logs:** written in the new `roofingMethodStatements` area: "Roofing method statement created", "Roofing method statement updated" (naming the changed fields, the previous title, and step order and status changes) and "Roofing method statement deleted".
- Responses return `_id` where the old backend returned `id`.

## Step 26: Scaffolding Risk Assessment and Method Statement APIs

**Action:** Port the four scaffolding risk assessment APIs and the four scaffolding method statement APIs of the old backend. No new packages. They work like the roofing ones (Steps 24 and 25), plus the kind of scaffolding work: `erection`, `alteration` or `dismantling`.

| Api | Method | Path                                        | Notes                                                                                                                   |
| --- | ------ | ------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| 1   | POST   | `/api/v1/scaffolding-risk-assessments`      | Create. `activityTypes` is required. Administrators only                                                                |
| 2   | GET    | `/api/v1/scaffolding-risk-assessments`      | Any signed-in user. As the roofing list, plus `activityType`, which matches the checks whose `activityTypes` contain it |
| 3   | PATCH  | `/api/v1/scaffolding-risk-assessments/:id`  | Update at least one field; `activityTypes` replaces the whole list. Administrators only                                 |
| 4   | DELETE | `/api/v1/scaffolding-risk-assessments/:id`  | Permanent delete. Administrators only                                                                                   |
| 1   | POST   | `/api/v1/scaffolding-method-statements`     | Create. `activityType` is required. Administrators only                                                                 |
| 2   | GET    | `/api/v1/scaffolding-method-statements`     | Any signed-in user. As the roofing list (sorted by `stepOrder` ascending), plus an `activityType` filter                |
| 3   | PATCH  | `/api/v1/scaffolding-method-statements/:id` | Update at least one field. Administrators only                                                                          |
| 4   | DELETE | `/api/v1/scaffolding-method-statements/:id` | Permanent delete. Administrators only                                                                                   |

- **Models:** `src/models/scaffoldingRiskAssessmentModel.ts` (`scaffoldingRiskAssessments`) and `src/models/scaffoldingMethodStatementModel.ts` (`scaffoldingMethodStatements`), with the same collections and fields as the old backend.
  - A risk assessment has `activityTypes`, a list of one or more types. The schema rejects an empty list as a second line of defense; the validation also rejects duplicates.
  - A method statement step has one required `activityType`. `stepOrder` is not unique, also not per activity type, as in the old backend.
- **Activity type filter:** the risk assessment list adds a `$match` on `activityTypes` to the base pipeline when `activityType` is sent, because the query name and the field name differ. The method statement list uses `filter(["activityType", "status"])`.
- **Validation:** `stepOrder` uses `z.int(...)` as in Step 25, so a missing or non-number value gets `Step order must be a whole number`.
- **Audit logs:** written in the new `scaffoldingRiskAssessments` and `scaffoldingMethodStatements` areas, with the old backend's actions and descriptions. The method statement descriptions name the activity type, and an update logs an activity type change.
- Responses return `_id` where the old backend returned `id`.

## Step 27: Client APIs

**Action:** Port the five client APIs of the old backend. No new packages.

| Api | Method | Path                         | Notes                                                                                                                                                                                                                                        |
| --- | ------ | ---------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | POST   | `/api/v1/clients`            | Create. `companyIds` (at least one, no duplicates, every company must exist)                                                                                                                                                                 |
| 2   | GET    | `/api/v1/clients`            | Paginated. Query: `search` (full name, email, registered business name, company number), `clientType`, `sourceType`, `status`, `page`, `limit` (max 100), `sortBy` (`createdAt`, `fullName`, `email`, `registeredBusinessName`), `sortOrder` |
| 3   | PATCH  | `/api/v1/clients/:id/status` | Activate or deactivate                                                                                                                                                                                                                       |
| 4   | PATCH  | `/api/v1/clients/:id`        | Update at least one field. `source` and `companyIds` replace the stored value                                                                                                                                                                |
| 5   | DELETE | `/api/v1/clients/:id`        | Permanent. Blocked while the client has contracts                                                                                                                                                                                            |

Every client route requires a signed-in administrator.

- **One collection.** `src/models/clientModel.ts` (`clients`) stores the companies as `companyIds`, a list of company ids, and the source as an embedded document. The old backend kept the links in a second `clientCompanies` collection, because Prisma needs a join model for a many-to-many relation. Here a client has only a few companies and they are always read with it, so the links are part of the client: a create or update is one write, with no transaction and no add/remove bookkeeping. A multikey index on `companyIds` finds the clients of a company.
- **`companyDetails`.** The companies are returned under `companyDetails`: filled by a `$lookup` in the list and by `populate` after a create or update. `sendResponse` leaves out `companyIds` beside it.
- **Update.** The business and platform rules (`assertClientDetailsRules` in `src/utils/clientUtil.ts`) are checked against the merged values, so the update reads the client first. It saves with a `{ updatedAt }` filter and returns `409` if the client changed in between, as the gang cover update does.
- **Email in updates.** The schema's `lowercase` setter does not run on updates, so the Zod email schema lowercases the email.
- **Contracts.** The delete and company-removal guards query `ContractModel` (`src/models/contractModel.ts`).
- **Audit logs:** written in the new `clients` area: "Client created", "Client updated", "Client status updated" and "Client deleted".
- Responses return `_id` where the old backend returned `id`. Existing data needs `companyIds` filled from the old `clientCompanies` records before it is read by this app.

## Step 28: Priority Rule APIs

**Action:** Port the five priority rule APIs of the old backend. No new packages.

| Api | Method | Path                         | Access and notes                                                                                                                                                         |
| --- | ------ | ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 1   | POST   | `/api/v1/priority-rules`     | Create. Administrators only                                                                                                                                              |
| 2   | GET    | `/api/v1/priority-rules`     | Any signed-in user. Paginated. Query: `search` (title, description), `targetDays`, `page`, `limit` (max 100), `sortBy` (`createdAt`, `title`, `targetDays`), `sortOrder` |
| 3   | GET    | `/api/v1/priority-rules/:id` | Any signed-in user                                                                                                                                                       |
| 4   | PATCH  | `/api/v1/priority-rules/:id` | At least one field. Administrators only                                                                                                                                  |
| 5   | DELETE | `/api/v1/priority-rules/:id` | Administrators only. Refused while jobs use the rule (reads the `jobs` collection directly until jobs are ported)                                                        |

- **Model:** `src/models/priorityRuleModel.ts` (`priorityRules`), with the same collection and fields as the old backend (`title`, `description`, `targetDays`). Jobs will store `priorityRuleId` when they are ported.
- **Audit logs:** "Priority rule created", "Priority rule updated" and "Priority rule deleted" in the new `priorityRules` area.

## Step 29: SOR Line APIs

**Action:** Port the four SOR line APIs of the old backend. Administrators only. No new packages.

| Api | Method | Path                    | Notes                                                                                                                 |
| --- | ------ | ----------------------- | --------------------------------------------------------------------------------------------------------------------- |
| 1   | POST   | `/api/v1/sor-lines`     | `rate` in pounds, stored as `rateInPence`                                                                             |
| 2   | GET    | `/api/v1/sor-lines`     | Paginated. Query: `search` (code, description), `status`, `unit`, `companyId`, `page`, `limit`, `sortBy`, `sortOrder` |
| 3   | PATCH  | `/api/v1/sor-lines/:id` | At least one field                                                                                                    |
| 4   | DELETE | `/api/v1/sor-lines/:id` | Refused while a contract uses the line. Checks the lines embedded in `contracts` (`src/models/contractModel.ts`)      |

- **Audit logs:** created, updated and deleted, in the new `sorLines` area.

## Step 30: Contract APIs

**Action:** Port the five contract APIs of the old backend. Administrators only. No new packages.

| Api | Method | Path                    |
| --- | ------ | ----------------------- |
| 1   | POST   | `/api/v1/contracts`     |
| 2   | GET    | `/api/v1/contracts`     |
| 3   | GET    | `/api/v1/contracts/:id` |
| 4   | PATCH  | `/api/v1/contracts/:id` |
| 5   | DELETE | `/api/v1/contracts/:id` |

- **Model:** `src/models/contractModel.ts`. The old `contractSorLines` collection is embedded as `sorLines`, so a create, update or delete is one write.
- **Guards:** update and delete read the `jobs`, `jobVisits` and `jobVisitSorLines` collections directly until those are ported.
- **Audit logs:** "Contract created", "Contract updated" and "Contract deleted" in the new `contracts` area.

## Step 31: User Update and Delete APIs

**Action:** Port the two user APIs added to the old backend. Administrators only. No new packages.

| Api | Method | Path                | Notes                                                                                                   |
| --- | ------ | ------------------- | ------------------------------------------------------------------------------------------------------- |
| 8   | PATCH  | `/api/v1/users/:id` | `fullName`, `email`, `companyId`. The role cannot be changed                                            |
| 9   | DELETE | `/api/v1/users/:id` | Refused for your own account and for a user used by gangs, gang histories, audit logs or rate histories |

## Step 32: Company Delete API and Update Guard

**Action:** Port the company delete and the update guard added to the old backend. No new packages.

- `DELETE /api/v1/companies/:id` (Api # 5) is refused while users, clients, SOR lines, contracts, jobs or gangs use the company.
- An update cannot make a company inactive while it has active contracts, unfinished jobs or active gangs.
- Jobs are read from the `jobs` collection until they are ported.

## Step 33: Gang Delete API

**Action:** Port the gang delete added to the old backend. No new packages.

- `DELETE /api/v1/gangs/:id` (Api # 7), administrators and roofing planners only, is refused while job visits or change history entries use the gang.
- Job visits are read from the `jobVisits` collection until they are ported.

## Step 34: Variation Rule Delete API

**Action:** Port the variation rule delete added to the old backend. No new packages.

- `DELETE /api/v1/variation-rules/:id` (Api # 5), administrators only. No guard: no record uses a variation rule.

## Step 35: Job APIs

**Action:** Port the seven job APIs of the old backend, and add two new ones: moving a job to another gang (Api # 8) and taking it off its gang (Api # 9). Roofing planners only. No new packages.

| Api | Method | Path                           |
| --- | ------ | ------------------------------ |
| 1   | POST   | `/api/v1/jobs`                 |
| 2   | GET    | `/api/v1/jobs`                 |
| 3   | GET    | `/api/v1/jobs/:id`             |
| 4   | PATCH  | `/api/v1/jobs/:id`             |
| 5   | DELETE | `/api/v1/jobs/:id`             |
| 6   | GET    | `/api/v1/jobs/stats/overview`  |
| 7   | POST   | `/api/v1/jobs/:id/assignments` |
| 8   | PATCH  | `/api/v1/jobs/:id/assignments` |
| 9   | DELETE | `/api/v1/jobs/:id/assignments` |

- **Models:**
  - `src/models/jobModel.ts` (`jobs`): the location is embedded; the company, client, contract and priority rule are references. The assigned gang is stored on the job as `gangId` (`null` until assigned, indexed), instead of the old backend's `jobAssignments` collection: a job has at most one gang, and assignments can still be listed by querying jobs by `gangId`. The response keeps the old shape, `jobAssignmentDetails: { gangDetails }`.
  - `src/models/jobChangeHistoryModel.ts` (`jobChangeHistories`): its own collection, because the history grows without limit and outlives a deleted job. Entries are never edited, so there is no `updatedAt`.
- **Not ported yet:** job visits and visit SOR lines, apart from the planner's visit APIs (Step 37). The old backend has no API for them, only the schema. The job, contract and gang guards read the `jobVisits` and `jobVisitSorLines` collections directly until they are ported.
- **Transactions:** update, delete, assign, move and unassign save the job (with its gang) and its history entry in one transaction, and only if the job is unchanged since it was read (`409` otherwise).
- **Other modules:** the client, company, contract, priority rule, gang and user guards now count jobs and job change history through these models. The gang delete guard counts the jobs assigned to the gang (jobs with that `gangId`).
- **Not ported:** the old backend's migration that gave existing jobs a placeholder location. This backend has no migrations, and every job here is created with a location.
- **Audit logs:** "Job created", "Job updated", "Job assigned to gang", "Job moved to another gang", "Job unassigned from gang" and "Job deleted" in the new `jobs` area.

## Step 36: Serverless Deployment (Vercel)

**Action:** Make the app work when a serverless host runs it. No new packages.

**Problem:** Vercel runs the Express app exported by `src/app.ts` and never runs `src/server.ts`. The database was connected only in `server.ts`, so on Vercel `connectDB()` was never called and every query failed after 10 seconds with `Operation '<collection>.findOne()' buffering timed out after 10000ms` (a 500). `app.ts` also did not import `src/lib/db.ts`, so the plugin that turns off `__v` (Step 13) was not registered there.

**`src/lib/db.ts`:** `connectDB()` keeps the connection attempt in a module-level promise and returns it to every caller, so the connection is opened once per process (or per serverless instance) and reused. A failed attempt is cleared, so the next call tries again. `disconnectDB()` clears it too.

**`src/middlewares/databaseMiddleware.ts`:** registered in `app.ts` with `app.use("/api", databaseMiddleware)`, after input sanitizing and before the routers. It awaits `connectDB()`. If the database cannot be reached, it logs `DATABASE CONNECTION FAILED:` and passes `AppError(503, ...)`.

**`src/app.ts`:** imports `./lib/db` first.

- A long-running server (`npm start`, `npm run dev`) still connects at startup in `server.ts`, so the middleware returns at once.
- On Vercel, the first `/api` request of each instance opens the connection. `GET /health` does not touch the database.
- `server.ts`'s process handlers and graceful shutdown do not run on Vercel; the platform manages the instances.

**Vercel settings:**

- Set every variable from `src/lib/env.ts` under **Project → Settings → Environment Variables** for each environment used. A missing one stops the function at startup.
- Vercel functions have no fixed IP addresses, so the MongoDB host must accept connections from any IP (in Atlas: **Network Access** → `0.0.0.0/0`). Otherwise every `/api` request returns 503.

## Step 37: Job Visit APIs

**Action:** Add the planner's job visit APIs: create, list, get one, change and delete a planned visit. Roofing planners only. No new packages.

| Api | Method | Path                     |
| --- | ------ | ------------------------ |
| 1   | POST   | `/api/v1/job-visits`     |
| 2   | GET    | `/api/v1/job-visits`     |
| 3   | GET    | `/api/v1/job-visits/:id` |
| 4   | PATCH  | `/api/v1/job-visits/:id` |
| 5   | DELETE | `/api/v1/job-visits/:id` |

- **Model:** `src/models/jobVisitModel.ts` (`jobVisits`). The SOR lines of a visit are embedded (`sorLines`, empty until the gang records them). The old backend's `jobVisitSorLines` collection is not ported: the contract guards still read it directly.
- **Variations:** `src/models/jobVisitVariationModel.ts` (`jobVisitVariations`), one document each with the `visitId` it was found on. They are not embedded, as they are priced and approved after the visit is over. The APIs still return them as `variations` of the visit. Their APIs (58 to 72) have their own router, controller, service and validation (`jobVisitVariation*`). `jobVisitRoute` nests that router at `/:id/variations` with `mergeParams`, so the URLs are under the visit. Api 72, the list across visits, is a second router in the same file, mounted at `/api/v1/job-visit-variations`. A change writes the variation and its visit in one transaction, and deleting a visit deletes them. A database that still holds them inside its visits needs `npx tsx src/migrations/moveJobVisitVariationsToCollectionMigration.ts`, run once. Each also keeps the `jobId` of its visit, which the APIs do not return. Variations saved without it need `npx tsx src/migrations/addJobIdToJobVisitVariationsMigration.ts`, run once and after the move above.
- **Create:** `{ jobId, visitDate, notes? }`. There is no gang in the request: the visit takes the job's gang (`Job.gangId`), and only a job that is `allocated` to a gang can have a visit. The old backend has no visit API, so these rules are new.
- **Date tag:** the contract's dates and the job's due date (the client due date, or the planned one when there is none) never refuse a visit. A visit outside the contract (Connect) or after the due date gets `isOutOfRange: true`, recalculated when its date changes. `visitDate` is a day or a date and time. The server also stores the UTC day (`visitDay`).
- **Visit number:** the gang's 1st, 2nd, 3rd visit of that UTC day, set by the server. A unique index on `gangId`, `visitDay` and `visitNumber` makes two visits saved at the same moment retry with the next number (up to five times, then `409`).
- **List:** `APIFeatures`, filters `jobId`, `gangId`, `status` and the whole-day range `visitDateFrom` to `visitDateTo`; each visit carries its job and gang (`jobDetails`, `gangDetails`).
- **Update and delete:** only a `planned` visit. Update changes the date and notes (not the job or gang), recalculates `isOutOfRange`, and gives the visit the next number when it moves to another day. Both save only while the visit is unchanged (`409` otherwise).
- **Audit logs:** "Job visit created", "Job visit updated" and "Job visit deleted" in the new `jobVisits` area.

## Step 38: AWS S3 Client

**Action:** Add the shared AWS S3 client. Nothing uses it yet; the upload and read APIs for RAMS photos come later.

**Commands to run:**

```bash
npm install @aws-sdk/client-s3
```

**Versions installed:** `@aws-sdk/client-s3` 3.1195.0 (Node 20 or later).

**`src/lib/s3.ts`:** one `S3Client`, built from `AWS_REGION`, `AWS_ACCESS_KEY_ID` and `AWS_SECRET_ACCESS_KEY`. The bucket (`AWS_S3_BUCKET`) is private; files will be uploaded and read through presigned URLs, and the database will store only the object keys. The client sets `requestChecksumCalculation: "WHEN_REQUIRED"`: by default the SDK adds a checksum to each presigned upload URL, computed on an empty body, which does not match the uploaded file.

**New environment variables** (added to `src/lib/env.ts`, no defaults): `AWS_REGION`, `AWS_S3_BUCKET`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`. Set them in `.env` and in each Vercel environment. The access key belongs to an IAM user that may only `s3:PutObject` and `s3:GetObject` under the bucket's `job-visits/` prefix.

## Step 39: S3 Services

**Action:** Add the basic S3 services. They enforce no business rule: the service that calls them decides the file types, the key paths and who may upload.

**Commands to run:**

```bash
npm install @aws-sdk/s3-request-presigner
```

**Versions installed:** `@aws-sdk/s3-request-presigner` 3.1195.0, the same version as `@aws-sdk/client-s3` (the two must match).

**`src/services/s3Service.ts`:**

| Function                   | What it does                                                                                                                                                |
| -------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `createS3UploadUrlService` | Presigned `PUT` URL (5 minutes by default). Uploading to an existing key overwrites it, so it is also the update. The signature fixes the `Content-Type`.   |
| `createS3ReadUrlService`   | Presigned `GET` URL (5 minutes by default). It does not check that the object exists.                                                                       |
| `updateS3ObjectService`    | Presigned `PUT` URL for a key that already exists, to replace the file. The old file stays until the new upload succeeds, so a failed upload loses nothing. |
| `deleteS3ObjectService`    | Deletes an object. A key that does not exist counts as deleted.                                                                                             |

- Defaults are in `src/constants/s3Constant.ts`; types are in `src/types/s3Type.ts`.
- A presigned `PUT` cannot limit the file size, and the server does not see the upload happen.

## Step 40: Risk Assessment Photo Upload URLs

**Action:** Add the API that gives the gang leader presigned S3 upload URLs for the photos of a risk assessment question. No new packages. The answer API does not use the uploaded keys yet.

| Api | Method | Path                                                                          |
| --- | ------ | ----------------------------------------------------------------------------- |
| 13  | POST   | `/api/v1/job-visits/:id/risk-assessments/:riskAssessmentId/photo-upload-urls` |

- **Body:** `{ photos: [{ contentType }] }`, from 1 to 5 entries (`JOB_VISIT_RISK_ASSESSMENT_MAX_PHOTOS`, also the most photos one answer can save); `contentType` is `image/jpeg` or `image/png` (`JOB_VISIT_RISK_ASSESSMENT_PHOTO_CONTENT_TYPES`).
- **Rules** (in `createJobVisitRiskAssessmentPhotoUploadUrlsService`): only the roofing operative who leads the visit's gang today, the visit must be `planned`, and the question must have `isPhotoRequired`.
- **Key:** built by the server, `job-visits/<visitId>/risk-assessments/<riskAssessmentId>/<uuid>.<jpg|png>` (`getJobVisitRiskAssessmentPhotoKey`). The client never chooses a path.
- **Signing:** one `createS3UploadUrlService` call per photo. Nothing is stored in the database, and the uploads are not checked.
- **Response:** `data.photoUploadUrls`, each `{ key, uploadUrl, expiresInSeconds }`, in request order.
- No audit log: nothing changes.

## Step 41: Risk Assessment Photos in the Answer and in Responses

**Action:** Make the answer API accept only uploaded keys, and make every visit response return the photos as presigned read URLs. No new packages.

- **Answer API (Api 12):** each `photos` entry must be a key that `getJobVisitRiskAssessmentPhotoKey` could have built for the same visit and question (`isJobVisitRiskAssessmentPhotoKey`: the question's folder, then a UUID and `.jpg` or `.png`), and no key is sent twice. Otherwise `400`. The check does not look in S3, so it does not prove that the file was uploaded.
- **Storage:** the database keeps only the keys.
- **Reads:** `getJobVisitDetailsService` and `getJobVisitsService` replace every `riskAssessments[].photos` key with a presigned GET URL (5 minutes, `createS3ReadUrlService`) before returning. Every API that returns a visit goes through one of them. A stored value that does not start with `job-visits/` (an old test value) is returned as it is.

## Step 42: Answer Once, Update Separately

**Action:** Api 12 now only gives the first answer of a question. A new API changes an answer and the photos on it. No new packages.

| Api | Method | Path                                                               |
| --- | ------ | ------------------------------------------------------------------ |
| 14  | PATCH  | `/api/v1/job-visits/:id/risk-assessments/:riskAssessmentId/answer` |

- **Api 12:** refuses a question that already has an answer (`400`), and its save is guarded so two first answers at the same moment cannot both win (`409`).
- **Api 14 rules:** the same leader, planned-visit and question checks as Api 12 (one shared helper, `getVisitForRiskAssessmentChangeService`, also used by the photo upload URLs API), and the question must already be answered.
- **`photos` is the whole final list.** An entry is a photo already on the answer (its stored key, or the signed URL the visit returned: the key is read from the URL path and must be on the answer) or a key of a new upload for this question. Any other value, or a repeat, is refused with `400` before anything is saved.
- **Save:** one `updateOne` guarded by the answer and photos that were read, so a concurrent change gives `409`.
- **Removed photos:** their files stay in S3, because the visit history still shows them (the visit history step). The app deletes no object, so the S3 user needs no `s3:DeleteObject`.
- **Audit log:** "Job visit risk assessment answer updated".

## Step 43: Visit-Only Questions and Steps

**Action:** The gang leader can add risk assessment questions and method statement steps to one visit only, and change or delete them. Six new APIs (Api 15 to 20) under `/api/v1/job-visits/:id/custom-risk-assessments` and `/custom-method-statements`. No new packages.

- **Storage:** they are added to the visit's own `riskAssessments` and `methodStatements` arrays with `isCustom: true` and a new `ObjectId` as `riskAssessmentId` / `methodStatementId`. The catalogues are not touched, so the existing answer, photo and update APIs work on them unchanged.
- **Rules (one shared helper, `getVisitForCustomRamsChangeService`):** the leader of the visit's gang today, a `planned` visit, and a timer that is started and not stopped (some `visitTimeSheet` entry has `startedAt` and no `endedAt`).
- **RAMS completed:** adding a question sets `ramsCompleted` to `false` in the same update. Deleting the last unanswered question runs the same check as the answer API and may set it to `true`.
- **Change or delete:** only `isCustom` items; a question that has an answer is locked, so deleting never removes photos.
- **Concurrency:** every write is guarded by the visit's `updatedAt` and, for an existing item, an `$elemMatch` on its id, `isCustom` and (for a question) `answer: null`; a miss is `409`.
- **Audit log:** one action for each of the six.

## Step 44: Visit History

**Action:** Every change of a job visit is saved as one entry in the `jobVisitHistories` collection, and Api 53 (`GET /api/v1/job-visits/:id/history`) lists them. No new packages and no migration.

- **Storage:** its own collection, not embedded in the visit: it grows without limit and outlives a deleted visit. Entries are never edited.
- **Writing:** every write of a visit goes through `changeJobVisitWithHistoryService`, which reads the visit, makes the change, reads it again and saves the difference, all in one transaction. A new write of a visit must go through it too, and add its action to `JOB_VISIT_HISTORY_ACTIONS`. A new field or list of a visit must be added to the `JOB_VISIT_HISTORY_*` constants, or its changes are not recorded.
- **Replica set:** transactions need MongoDB to run as a replica set (Atlas does).
- **Files:** a photo or image removed from a visit is no longer deleted from S3, so the history can still show it.
- **Old data:** changes made before this step have no history.

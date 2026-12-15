# Backend Setup Steps (Node.js + Express + TypeScript + Prisma)

This document outlines the step-by-step process for setting up a backend project using Node.js, Express, TypeScript, and Prisma. It is written to be reusable across projects.

## Step 1: Create `package.json` and `package-lock.json`

**Action:** Initialize the project to manage dependencies and scripts.

**Details:**
`package.json` tracks the project's dependencies, their versions, and the scripts used to run, build, and lint the app. `package-lock.json` records the exact installed version of every dependency, so every machine and deployment installs the same versions. Both files must be committed to git.

After generating `package.json`, clean it up:

- `"private": true` — prevents the project from being accidentally published to the npm registry.
- `"type": "commonjs"` — set explicitly. Node.js recommends always declaring `"type"`, even for CommonJS projects, so the project does not depend on Node's default.
- `"engines": { "node": ">=24" }` — documents the minimum Node.js version (Node 24 is the current LTS line).
- Remove the defaults that do not apply to a backend app: `main`, `keywords`, `author`, `license`, `directories`, and the placeholder `test` script.

**Commands to run:**
```bash
npm init -y
# clean up package.json as described above, then:
npm install
```
*(`npm init -y` accepts all defaults. Running `npm install` afterwards creates `package-lock.json`.)*

**Resulting `package.json`:**
```json
{
  "name": "project-name",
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
*(If the project folder is already a git repository with a remote, `npm init` also adds `repository`, `bugs`, and `homepage` fields — keep them.)*

## Step 2: TypeScript Setup

**Action:** Install TypeScript, Node.js type definitions, and a development runner, then create `tsconfig.json`.

**Details:**
Node.js does not type-check TypeScript, so we need:

- `typescript` — the compiler (`tsc`), used for type checking and for building `src/` into `dist/` for production.
- `@types/node` — type definitions for Node.js built-in modules. Match its major version to the Node.js version in `engines` (Node 24 → `@types/node@^24`).
- `tsx` — runs TypeScript directly in development and restarts on file changes (`tsx watch`). It replaces `ts-node-dev` (unmaintained) and `nodemon`. It supports tsconfig path aliases and enums. It does **not** type-check, so type checking runs separately with `tsc --noEmit`.

**Choosing the TypeScript version:**
TypeScript 7 (the Go-based compiler) ships without a programmatic compiler API, which tools like `typescript-eslint` depend on (`typescript-eslint` requires `typescript <6.1`). Until `typescript-eslint` supports TypeScript 7, pin TypeScript to the 6.0 line with `~6.0.x` (allows patch updates only). Re-check this before each new project.

**Commands to run:**
```bash
npm install -D typescript@~6.0.3 @types/node@^24 tsx
```

**`tsconfig.json` configuration:**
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

- `target: "es2024"` — Node 24 supports ES2024 natively, so no down-levelling is needed.
- `module` / `moduleResolution: "nodenext"` — follows Node's real module rules. Because `package.json` has `"type": "commonjs"`, the output is CommonJS. (The older `node`/`node10` resolution is deprecated in TypeScript 6 and removed in 7.)
- `types: ["node"]` — TypeScript 6 no longer loads every `@types/*` package automatically (the default is now `[]`), so Node types must be listed explicitly.
- `isolatedModules: true` — required for safe per-file transpiling, which is how `tsx` (esbuild) works.
- `sourceMap: true` — error stack traces in production point to the `.ts` source lines.

**Scripts added to `package.json`:**
```json
"scripts": {
  "dev": "tsx watch src/server.ts",
  "build": "tsc",
  "start": "node dist/server.js",
  "typecheck": "tsc --noEmit"
}
```

- `dev` — runs the server and restarts on every file change.
- `build` — type-checks and compiles `src/` to `dist/`.
- `start` — runs the compiled production build.
- `typecheck` — type-checks without emitting files (use in CI and before commits).

## Step 3: Set up Express and a Modular Server

**Action:** Install Express, split the app into `app.ts` (Express logic) and `server.ts` (server logic), and run it with `npm run dev`.

**Details:**
We install `express` (v5) and its type definitions `@types/express`.

**Code conventions:**

- **ES module syntax** — always write `import` / `export` (never `require` / `module.exports`). TypeScript compiles it to CommonJS because `package.json` has `"type": "commonjs"`, so relative imports need no file extensions (`import app from "./app"`).
- **Relative imports** — no path aliases (`@src/*`). Imports use relative paths like `./app` or `../utils/appError`.

**`src/app.ts`** builds and exports the Express app only. It never calls `listen()`, so the app can be imported on its own (for example, in tests).

```ts
import express, { type Request, type Response } from "express";

const app = express();

// Body parser — reads JSON request bodies into req.body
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

**`src/server.ts`** imports the app and starts listening on a port (default `5000`).

```ts
import app from "./app";

const PORT = Number(process.env.PORT) || 5000;

const server = app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});

// Express 5 passes listen errors (e.g. port already in use) to this event
server.on("error", (error) => {
  console.error("Failed to start server:", error);
  process.exit(1);
});
```

*(`process.env.PORT` is read directly here only temporarily; a later step moves all environment variables into a validated `src/lib/env.ts`.)*

**Commands to run:**
```bash
npm install express
npm install -D @types/express
npm run dev
```

`npm run dev` runs `tsx watch src/server.ts`, which starts the server and restarts it on every file change. Visiting `http://localhost:5000/` returns:

```json
{ "status": "success", "message": "Welcome to the API", "data": null }
```

## Step 4: Request Logging and Environment Validation

**Action:** Add `morgan` for HTTP request logging, and validate all environment variables with `zod` in `src/lib/env.ts`.

**Commands to run:**
```bash
npm install zod morgan dotenv
npm install -D @types/morgan
```

### Environment validation (`src/lib/env.ts`)

**Details:**
Every environment variable is defined in one Zod schema. At startup, `process.env` is parsed against it. If any variable is missing or has the wrong type, the app throws an error and stops immediately, instead of starting with bad config and failing later. The rest of the app imports the typed `env` object and never reads `process.env` directly.

`.env` is loaded with `dotenv`, the most widely used loader in the Node.js community. A missing `.env` file is not an error (in production, variables usually come from the hosting platform); the Zod schema catches any variable that is still missing. Variables already set in the real environment are never overwritten by `.env`. `quiet: true` hides dotenv's startup log line.

```ts
import dotenv from "dotenv";
import * as z from "zod";

dotenv.config({ quiet: true });

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "production", "test"]),
  PORT: z.coerce.number().int().min(1).max(65535),
  APP_NAME: z.string().trim().min(1),
});

const parsedEnv = envSchema.safeParse(process.env);

// Fail fast: stop the app at startup if any variable is missing or invalid
if (!parsedEnv.success) {
  throw new Error(
    `Invalid environment variables:\n${z.prettifyError(parsedEnv.error)}`,
  );
}

export const env = parsedEnv.data;
```

- Environment variables are always strings, so numbers use `z.coerce.number()` to convert them.
- `z.prettifyError()` (Zod v4) lists every invalid variable at once, for example:

```
Error: Invalid environment variables:
✖ Invalid option: expected one of "development"|"production"|"test"
  → at NODE_ENV
✖ Invalid input: expected number, received NaN
  → at PORT
```

**`.env` variables required so far:**
```
NODE_ENV=development
PORT=5000
APP_NAME=your-app-name
```

- No default values are ever defined in the schema — every value must come from the real environment.

`.env` must be listed in `.gitignore` and never committed. Every time a variable is added to the schema, it must also be added to `.env` (and to the production environment).

`src/server.ts` now reads the port from `env.PORT` instead of `process.env.PORT`. Import `./lib/env` first in `server.ts` so validation runs before anything else.

### Request logging (`morgan`)

Added in `src/app.ts` as the first middleware, so every request is logged:

```ts
import morgan from "morgan";
import { env } from "./lib/env";

// Short colored output in development, standard Apache "combined" format everywhere else
app.use(morgan(env.NODE_ENV === "development" ? "dev" : "combined"));
```

## Step 5: ESLint

**Action:** Set up ESLint with TypeScript support so problems (unused variables and imports, unhandled promises, unsafe code) are reported while developing.

**Details:**
ESLint finds bugs and code-quality problems; it does not format code (Prettier's job) or replace type checking (`tsc --noEmit`).

We use ESLint's flat config (ESLint 9+). The config file is **`eslint.config.mjs`**: the `.mjs` extension lets it use `import`/`export` syntax even though the project is `"type": "commonjs"`. (Legacy `.eslintrc.*` files are not supported.)

- `eslint` — the linter.
- `@eslint/js` — ESLint's core recommended rules.
- `typescript-eslint` — TypeScript parser and rules. It requires `typescript <6.1` (see Step 2).

**Commands to run:**
```bash
npm install -D eslint @eslint/js typescript-eslint
```

**`eslint.config.mjs`:**
```js
import js from "@eslint/js";
import { defineConfig, globalIgnores } from "eslint/config";
import tseslint from "typescript-eslint";

export default defineConfig(
  // Never lint build output or dependencies
  globalIgnores(["dist/", "node_modules/"]),

  // ESLint's core recommended rules (all files)
  js.configs.recommended,

  // TypeScript files: recommended rules + type-aware rules
  {
    files: ["**/*.ts"],
    extends: [tseslint.configs.recommendedTypeChecked],
    languageOptions: {
      parserOptions: {
        // Uses tsconfig.json to give rules access to type information
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      // Unused variables and imports. Prefix a name with _ to mark it as
      // intentionally unused (e.g. Express's `_req`, `_next`).
      "@typescript-eslint/no-unused-vars": [
        "warn",
        {
          args: "after-used",
          argsIgnorePattern: "^_",
          varsIgnorePattern: "^_",
          caughtErrorsIgnorePattern: "^_",
          ignoreRestSiblings: true,
        },
      ],

      // Use `import type` for type-only imports
      "@typescript-eslint/consistent-type-imports": "warn",

      // Promises must be awaited or handled
      "@typescript-eslint/no-floating-promises": "error",

      // Don't pass async functions where a sync callback is expected,
      // except Express handlers (Express 5 handles rejected promises)
      "@typescript-eslint/no-misused-promises": [
        "error",
        { checksVoidReturn: { arguments: false } },
      ],

      // `any` is allowed only where explicitly needed, but flagged
      "@typescript-eslint/no-explicit-any": "warn",

      // Always use === / !==
      eqeqeq: ["error", "always"],
    },
  },
);
```

Notes:

- `defineConfig` (from `eslint/config`) replaces the deprecated `tseslint.config()` helper.
- `recommendedTypeChecked` enables rules that need type information (such as `no-floating-promises`), so it is scoped to `**/*.ts` files that belong to `tsconfig.json`.
- **Warnings** (unused code, `any`, type imports) are reported but don't block. **Errors** (unhandled promises, `==`) block `npm run dev`.

**Scripts added to `package.json`:**
```json
"lint": "eslint .",
"lint:fix": "eslint . --fix",
"dev": "eslint . && tsx watch src/server.ts"
```

- `dev` lints first: warnings are printed, and errors stop the server from starting.
- `lint:fix` auto-fixes what it can (for example, converting imports to `import type`).

**Editor feedback:** install the **ESLint** extension in VS Code (`dbaeumer.vscode-eslint`) to see warnings and errors inline while typing.

## Step 6: Install Prisma

**Action:** Install the Prisma CLI and Prisma Client, pinned to a version that supports the project's database.

**Details:**

- `prisma` — the CLI (`prisma init`, `prisma db push`, `prisma generate`, `prisma studio`). Only needed during development and build, so it is a **dev dependency**.
- `@prisma/client` — the query client the app uses at runtime, so it is a regular **dependency**.

Both packages must always be on the **exact same version**.

**Choosing the Prisma version (MongoDB):**
Prisma ORM 7 does **not** support MongoDB; MongoDB support returns in Prisma ORM 8. Until Prisma 8 is stable, MongoDB projects must use the latest **Prisma 6.x** release, as recommended by Prisma's and MongoDB's documentation. For PostgreSQL projects, use the latest stable Prisma instead.

Pin with `~` (patch updates only) so npm can never upgrade to 7 or 8. Install with an explicit version: npm's `latest` tag may point to a release candidate (for example `8.0.0-rc.x`), so a plain `npm install prisma` is not safe.

**Commands to run:**
```bash
# check the latest 6.x version first
npm view prisma@6 version
npm view @prisma/client@6 version

npm install -D prisma@~6.19.3
npm install @prisma/client@~6.19.3

# verify
npx prisma --version
```

**Known `npm audit` findings:**
Prisma 6's CLI depends on `deepmerge-ts` <8 (reported as high severity) through `@prisma/config`. It only runs inside the CLI on our own config, never in the running app. `npm audit fix --force` would upgrade to Prisma 7, which drops MongoDB support, so do **not** run it.

## Step 7: Initialize Prisma

**Action:** Create the Prisma schema, the Prisma config file, and the connection variable.

**Details:**
`npx prisma init --datasource-provider mongodb` (Prisma 6.19) generates `prisma/schema.prisma`, `prisma.config.ts`, and also **appends an example `DATABASE_URL` to `.env`** and edits `.gitignore`. To keep the real `.env` untouched, run `init` once in an empty scratch folder to see the current output, then create the files by hand in the project.

**Choices:**

- **Generator `prisma-client`** (not the classic `prisma-client-js`). It is the default in `init` and the only generator in Prisma 7/8, which makes the future upgrade easier. It generates TypeScript source into our project instead of `node_modules`.
- **Output in `src/generated/prisma`** — inside `src/` so `tsc` compiles it with the rest of the app (`rootDir` is `./src`). Generated code is never committed or linted.
- **`moduleFormat = "cjs"`** — matches `"type": "commonjs"`.
- **`prisma.config.ts`** — the current Prisma config standard (required in Prisma 7/8). When it exists, Prisma **does not** load `.env` by itself.
- **Variable name `DATABASE_URL`** — Prisma's convention.

**`prisma/schema.prisma`:**
```prisma
generator client {
  provider     = "prisma-client"
  output       = "../src/generated/prisma"
  moduleFormat = "cjs"
}

datasource db {
  provider = "mongodb"
  url      = env("DATABASE_URL")
}
```

**`prisma.config.ts`** (project root) — reads the URL from the validated `env` object, so the Prisma CLI fails with the same clear error as the app when a variable is missing:
```ts
import { defineConfig } from "prisma/config";
import { env } from "./src/lib/env";

export default defineConfig({
  schema: "prisma/schema.prisma",
  engine: "classic",
  datasource: {
    url: env.DATABASE_URL,
  },
});
```

**`src/lib/env.ts`** — add the connection string to the schema:
```ts
DATABASE_URL: z
  .string()
  .trim()
  .regex(/^mongodb(\+srv)?:\/\//, {
    error: "Must start with mongodb:// or mongodb+srv://",
  }),
```

`.env`: `DATABASE_URL="mongodb+srv://USER:PASSWORD@HOST/DATABASE_NAME?retryWrites=true&w=majority"`. Always include the database name in the path (otherwise MongoDB uses `admin`), and percent-encode special characters in the password.

**`.gitignore`:**
```
# Prisma generated client
src/generated/
```

**`eslint.config.mjs`** — ignore generated code, and let typed linting cover `prisma.config.ts` (it is outside `tsconfig.json`'s `src` include):
```js
globalIgnores(["dist/", "node_modules/", "src/generated/"]),
// ...
projectService: {
  allowDefaultProject: ["prisma.config.ts"],
},
```

**Verify:**
```bash
npx prisma validate
```

## Step 8: Define Data Models

**Action:** Add models to `prisma/schema.prisma`, then validate and generate the typed client.

**Details:**
All models live in `prisma/schema.prisma`. TypeScript types for every model are generated automatically by `prisma generate` — there is no need to write interfaces by hand.

**Example — `User` model:**
```prisma
model User {
  id        String   @id @default(auto()) @map("_id") @db.ObjectId
  fullName  String
  email     String   @unique
  password  String
  bio       String?
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  @@map("users")
}
```

**Model rules:**

- **ID (MongoDB):** `id String @id @default(auto()) @map("_id") @db.ObjectId`. Prisma does not allow field names starting with `_`, so the MongoDB `_id` is exposed as `id` in code. Every field that stores another document's id (foreign key) also needs `@db.ObjectId`.
- **Timestamps:** every model has `createdAt DateTime @default(now())` and `updatedAt DateTime @updatedAt` (set automatically by Prisma).
- **Collection name:** model names are singular PascalCase (`User`); collections are plural lowercase via `@@map("users")`.
- **Optional fields:** mark with `?` (e.g. `bio String?`). When creating records, always write optional fields as `null` explicitly — MongoDB treats "missing" and `null` differently, and a plain `null` filter only matches stored `null` values. Writing `null` keeps filters working the same on MongoDB and PostgreSQL.
- **Unique fields:** `@unique` (e.g. `email`) creates a unique index; duplicates fail with Prisma error `P2002`.
- **Indexes:** add `@@index([field])` for fields used in filters or sorting.
- **Money:** MongoDB's Prisma connector does not support `Decimal`; store amounts as `Int` in the smallest unit (e.g. cents).
- **Database-agnostic schema:** avoid MongoDB-only features (such as composite `type` blocks) where possible, so a later move to PostgreSQL only requires changing ids and the datasource.
- **Validation:** Prisma schemas only enforce types, required/optional, `@unique` and `@default`. Length limits, formats (email), trimming, etc. are validated with Zod at the request level.
- **Passwords:** must be hashed (e.g. with `bcrypt`) before saving in any real feature — never stored as plain text.

**Commands to run:**
```bash
npx prisma format     # formats and aligns schema.prisma
npx prisma validate   # checks the schema is valid
npx prisma generate   # regenerates the typed client in src/generated/prisma
```

Run `prisma generate` after **every** schema change, otherwise the TypeScript types in code are out of date.

## Step 9: Push the Schema and Connect the App

**Action:** Sync the schema to the database, create one shared Prisma Client, connect at startup, and shut down cleanly.

### Push the schema

```bash
npx prisma db push
```

For MongoDB this creates missing collections and the indexes declared in the schema (`@unique`, `@@index`), then regenerates the client. It never creates migration files and never changes existing documents (see the data-migration notes in Step 8 and `prismaMongoDbOfficial.md`). It fails if existing data violates a new unique index, or if your IP is not in Atlas's Network Access allowlist.

### Shared client (`src/lib/prisma.ts`)

```ts
import { PrismaClient } from "../generated/prisma/client";

// One shared Prisma Client for the whole app. Each PrismaClient owns its own
// connection pool, so creating more than one would open extra connections.
export const prisma = new PrismaClient();
```

Always import `prisma` from this file; never call `new PrismaClient()` anywhere else. (`tsx watch` restarts the whole process on changes, so no hot-reload guard is needed.)

### Connect at startup, safety nets, and graceful shutdown (`src/server.ts`)

```ts
import type { Server } from "node:http";
import { env } from "./lib/env";
import { prisma } from "./lib/prisma";
import app from "./app";

let server: Server | undefined;

// Stop accepting requests, let in-flight ones finish, close the database
// connection, then exit with the given code.
const shutdown = (exitCode: number): void => {
  const closeDatabaseAndExit = (): void => {
    prisma
      .$disconnect()
      .catch((error: unknown) => {
        console.error("Error while disconnecting from the database:", error);
      })
      .finally(() => process.exit(exitCode));
  };

  if (server) {
    server.close(closeDatabaseAndExit);
  } else {
    closeDatabaseAndExit();
  }
};

// ─── Process-level Safety Nets ────────────────────────────────────────────────

// A synchronous error nobody caught (e.g. thrown inside a timer). The process
// may now be in an unknown state, so exit immediately — never keep serving.
process.on("uncaughtException", (error: Error) => {
  console.error("UNCAUGHT EXCEPTION! Shutting down...", error);
  process.exit(1);
});

// A rejected promise nobody handled (e.g. a forgotten await outside a
// request). Shut down gracefully so in-flight requests can finish.
process.on("unhandledRejection", (reason: unknown) => {
  console.error("UNHANDLED REJECTION! Shutting down...", reason);
  shutdown(1);
});

// Ctrl+C (SIGINT) and platform/Docker stop signals (SIGTERM)
process.on("SIGINT", () => {
  console.log("SIGINT received. Shutting down...");
  shutdown(0);
});
process.on("SIGTERM", () => {
  console.log("SIGTERM received. Shutting down...");
  shutdown(0);
});

// ─── Startup ──────────────────────────────────────────────────────────────────

const startServer = async (): Promise<void> => {
  // Connect before accepting requests, so the app fails fast at startup
  // if the database is unreachable (wrong URL, IP not allowlisted, etc.)
  await prisma.$connect();
  console.log("Database connected");

  server = app.listen(env.PORT, () => {
    console.log(`Server is running on port ${env.PORT}`);
  });

  // Express 5 passes listen errors (e.g. port already in use) to this event
  server.on("error", (error) => {
    console.error("Failed to start server:", error);
    process.exit(1);
  });
};

startServer().catch((error: unknown) => {
  console.error("Failed to start the application:", error);
  shutdown(1);
});
```

- `uncaughtException` — a synchronous error nobody caught (e.g. thrown inside a timer). The process may be in an unknown state, so it logs and exits immediately.
- `unhandledRejection` — a rejected promise nobody handled. It logs and shuts down gracefully (in-flight requests finish, the database disconnects).
- `SIGINT` is sent by Ctrl+C; `SIGTERM` is sent by hosting platforms and Docker when stopping or redeploying. Both shut down gracefully with exit code 0.
- Errors inside requests never reach these handlers — `catchAsync` and the global error handler deal with them. These handlers are the last line of defence; the hosting platform or a process manager restarts the app after it exits.

### Scripts added to `package.json`

```json
"db:push": "prisma db push",
"prisma:generate": "prisma generate",
"postinstall": "prisma generate"
```

- `postinstall` runs automatically after every `npm install`. Because the generated client (`src/generated/`) is not committed, this recreates it on every fresh clone and every deployment before `npm run build`.
- `prisma.config.ts` loads `src/lib/env.ts`, so **all** environment variables must be available when `npm install` / `prisma generate` runs (including in CI and deployment builds).

### Production build note

`tsc` does not copy Prisma's query engine binary (`query_engine-*.node`) into `dist/`. The compiled client still finds it through its fallback search paths (the generated folder in `src/generated/prisma` and `node_modules/@prisma/engines`), so `npm run build && npm start` works as long as `npm install` (and therefore `prisma generate`) has run on the same machine. Deploy the whole project (not only `dist/`).

## Step 10: Error Handling and the CRUD Pattern

**Action:** Add the shared building blocks (`AppError`, `catchAsync`, validation middleware, global error handler), then build every feature with the same request → response flow.

### Request lifecycle

```
Request
  → route (src/routes/userRoutes.ts)
  → validation middleware (Zod)        fail → AppError 400 ─┐
  → controller (wrapped in catchAsync)                      │
  → service (Prisma queries)          throws AppError ──────┤
  ← sendResponse(res, status, { status, message, data })    │
                                     global error handler ◄─┘
```

Every response — success or error — has the same shape: `{ "status": "success" | "fail" | "error", "message": string, "data": unknown }`.

### Shared building blocks

| File | Purpose |
|---|---|
| `src/utils/sendResponse.ts` | Sends every response in the `{ status, message, data }` shape |
| `src/utils/appError.ts` | Expected (operational) error with a status code; `status` is `"fail"` for 4xx and `"error"` for 5xx |
| `src/utils/catchAsync.ts` | Wraps async controllers and forwards any error to `next(err)` — no try/catch in controllers |
| `src/middlewares/validation.ts` | `validation(schema, source)` with source `"body"`, `"query"` or `"params"` — validates with Zod and stores the result on `req.validatedBody` / `req.validatedQuery` / `req.validatedParams` |
| `src/types/expressTypes.d.ts` | Adds `validatedBody` / `validatedQuery` / `validatedParams` to Express's `Request` type |
| `src/controllers/errorController.ts` | Global error handler — converts every error into a response |

Express 5 makes `req.query` a read-only getter, so validated data is stored on the custom `validated*` properties. Controllers always read from those, never from `req.body` / `req.query` / `req.params`.

### Global error handler — Prisma error mapping

Prisma error codes are the same on MongoDB and PostgreSQL, so this mapping works on both.

| Error | When it happens | Response |
|---|---|---|
| `AppError` | Thrown by our own code (service, middleware) | Sent as-is |
| Prisma `P2002` | Unique constraint failed (e.g. duplicate email) | `400` — "A record with this value already exists" |
| Prisma `P2025` | Record to update/delete was not found | `404` — "User not found" (uses the model name) |
| Prisma `P2023` | Malformed id (e.g. not a valid ObjectId) | `400` — "Invalid id format" |
| `SyntaxError` (`entity.parse.failed`) | Malformed JSON request body | `400` — "Invalid JSON in request body" |
| Anything else | Programming / unknown error | `500` — generic message; full error logged on the server only |

```ts
import { Prisma } from "../generated/prisma/client";

if (err instanceof AppError) {
  error = err;
} else if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
  error = handleUniqueConstraintError(err);
} else if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2025") {
  error = handleRecordNotFoundError(err);
} else if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2023") {
  error = handleInvalidIdError();
} else {
  console.error("UNEXPECTED ERROR:", err);
  error = new AppError(500, "Something went wrong. Please try again later.");
}
```

Notes:

- For `P2002`, `err.meta.target` is the **index name** on MongoDB (e.g. `users_email_key`) and an **array of field names** on PostgreSQL.
- For `P2025`, `err.meta.modelName` gives the model (e.g. `User`), so the message becomes "User not found".
- The handler must keep all 4 parameters `(err, req, res, next)` — that is how Express recognizes an error handler.

### `src/app.ts` order

```ts
app.use(morgan(...));                 // 1. request logging
app.use(express.json());              // 2. body parser
app.use("/api/v1/users", userRouter); // 3. feature routers

// 4. unknown routes → 404 (Express 5 wildcard syntax)
app.all("/{*splat}", (req, _res, next) => {
  next(new AppError(404, `Cannot find ${req.method} ${req.originalUrl} on this server`));
});

app.use(globalErrorHandler);          // 5. global error handler — always last
```

### Files for each feature

For a feature named `user`:

| File | Responsibility |
|---|---|
| `src/validations/userValidation.ts` | Zod schemas for params, body, and query (`.strict()` rejects unknown fields) |
| `src/types/userType.ts` | Types inferred from the Zod schemas (`z.infer<typeof schema>`) |
| `src/routes/userRoutes.ts` | Maps method + path → validation middleware(s) → controller; numbered `// Api # N` comments |
| `src/controllers/userController.ts` | Reads validated input, calls one service, sends the response |
| `src/services/userServices.ts` | All business logic and Prisma queries; numbered `// Step N:` comments |

### Route example

```ts
// (root)/api/v1/users/:id
// Api # 4
userRouter.patch(
  "/:id",
  validation(userIdParamsSchema, "params"),
  validation(updateUserSchema, "body"),
  updateUser,
);
```

### Controller example

Controllers only do three things: read validated input, call a service, send the response.

```ts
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

`data` is always an object with named keys (`{ user }`, `{ users }`), never a bare array or value.

### Service example

```ts
// The password is never returned in any response.
const OMIT_PASSWORD = { password: true } as const;

// FUNCTION
export const getUserDetailsService = async (id: string) => {
  // Step 1: Find the user by id
  const user = await prisma.user.findUnique({ where: { id }, omit: OMIT_PASSWORD });

  // Step 2: Ensure it exists
  if (!user) {
    throw new AppError(404, "User not found");
  }

  return user;
};

// FUNCTION
export const updateUserService = async (id: string, body: UpdateUserBody) => {
  // Step 1: Update the user. A missing id throws Prisma P2025 → 404.
  const user = await prisma.user.update({ where: { id }, data: body, omit: OMIT_PASSWORD });

  return user;
};
```

### Service rules

- **Only services use Prisma.** Controllers and routes never import `prisma`.
- **Database-agnostic queries only** for CRUD (`findUnique`, `findMany`, `create`, `update`, `delete`, `count`) — they work unchanged on MongoDB and PostgreSQL. Complex MongoDB aggregations use `aggregateRaw`.
- **Never return sensitive fields** — use `omit` (or `select`) in the query itself, e.g. `omit: { password: true }`.
- **Write optional fields as `null` on create** (`bio: body.bio ?? null`), so `null` filters behave the same on both databases.
- **Missing records:**
  - `findUnique` returns `null` → the service throws `AppError(404, "<Model> not found")`.
  - `update` / `delete` throw `P2025` → the global error handler returns 404. No extra "check first" query is needed.
- **Return types** are inferred from the Prisma query (including `omit` / `select`), so they stay exact. Never use `Promise<any>`.
- Services receive plain data (never `req` / `res`) and return data; the controller decides the response.

### CRUD endpoints (example)

| Api | Method | Path | Success |
|---|---|---|---|
| 1 | POST | `/api/v1/users` | `201` — `{ user }` |
| 2 | GET | `/api/v1/users` | `200` — `{ users }` |
| 3 | GET | `/api/v1/users/:id` | `200` — `{ user }` |
| 4 | PATCH | `/api/v1/users/:id` | `200` — `{ user }` |
| 5 | DELETE | `/api/v1/users/:id` | `200` — `data: null` |

Example validation error (`400`):

```json
{
  "status": "fail",
  "message": "Validation failed",
  "data": {
    "errors": [
      { "field": "email", "message": "Please provide a valid email address" },
      { "field": "password", "message": "Password must be at least 8 characters" }
    ]
  }
}
```

## Step 11: Data Migrations (`migrate-mongo`)

**Action:** Set up `migrate-mongo` to change existing documents when the schema changes.

**Details:**
With MongoDB, `prisma db push` only creates collections and indexes — it never changes existing documents, and `prisma migrate` is not supported. When a schema change affects existing data, a **data migration** updates the documents:

| Schema change | `db push` | Data migration |
|---|---|---|
| New model / new index / new optional field | Yes | No |
| New **required** field | Yes | **Yes** — backfill existing documents |
| Rename a field | Yes | **Yes** (unless `@map` keeps the old name) |
| Change a field's type | Yes | **Yes** — convert existing values |
| Remove a field | Yes | Optional — clean up old data |

Order: run the migration first, then `prisma db push`. Before adding a new `@unique`, make sure no duplicates exist, or `db push` fails.

`migrate-mongo` uses the official `mongodb` driver (its peer dependency), and records applied migrations in a `changelog` collection so each one runs only once.

**Commands to run:**
```bash
npm install -D migrate-mongo mongodb
```

**`src/lib/migrateMongoConfig.ts`:**
```ts
import dns from "node:dns";
import { env } from "./env";

// mongodb+srv URLs need a DNS SRV lookup. On some Windows/network setups
// Node's resolver refuses SRV queries (querySrv ECONNREFUSED), so this CLI
// process uses public DNS servers. This only affects the migration CLI —
// the app connects through Prisma, which resolves DNS on its own.
dns.setServers(["1.1.1.1", "8.8.8.8"]);

const config = {
  mongodb: {
    // databaseName is omitted on purpose: the database name in DATABASE_URL
    // is used, so migrations always run against the same DB as the app.
    url: env.DATABASE_URL,
    options: {},
  },
  migrationsDir: "src/migrations",
  changelogCollectionName: "changelog",
  lockCollectionName: "changelog_lock",
  lockTtl: 0,
  migrationFileExtension: ".ts",
  useFileHash: false,
  moduleSystem: "commonjs",
};

export default config;
```

- Migrations live in `src/migrations/` so they are type-checked and linted like the rest of the code.
- The URL comes from the validated `env` object (never `process.env`).
- **`querySrv ECONNREFUSED`**: `migrate-mongo` uses the Node.js MongoDB driver, which resolves `mongodb+srv://` addresses through Node's own DNS resolver. On some machines that resolver refuses SRV lookups, even though Prisma connects fine (Prisma's engine resolves DNS separately) and the IP is allowlisted in Atlas. `dns.setServers([...])` at the top of the config fixes it for the migration CLI only.

**Migration template — `src/migrations/sample-migration.ts`:**
`migrate:create` copies this file for every new migration. The file itself is never run.

```ts
import type { Db } from "mongodb";

// Use the real collection names from schema.prisma's @@map (e.g. "users").
export const up = async (db: Db): Promise<void> => {
  // Step 1: Describe and apply the change, e.g.:
  // await db.collection("users").updateMany(
  //   { phoneNumber: { $exists: false } },
  //   { $set: { phoneNumber: null } },
  // );
  await Promise.resolve(db);
};

// Reverse exactly what `up` did, so the migration can be rolled back.
export const down = async (db: Db): Promise<void> => {
  // Step 1: Undo the change, e.g.:
  // await db.collection("users").updateMany({}, { $unset: { phoneNumber: "" } });
  await Promise.resolve(db);
};
```

**Scripts added to `package.json`** (run through `tsx`, so migrations are written in TypeScript):
```json
"migrate:create": "tsx node_modules/migrate-mongo/bin/migrate-mongo.js create -f src/lib/migrateMongoConfig.ts",
"migrate:up": "tsx node_modules/migrate-mongo/bin/migrate-mongo.js up -f src/lib/migrateMongoConfig.ts",
"migrate:down": "tsx node_modules/migrate-mongo/bin/migrate-mongo.js down -f src/lib/migrateMongoConfig.ts",
"migrate:status": "tsx node_modules/migrate-mongo/bin/migrate-mongo.js status -f src/lib/migrateMongoConfig.ts"
```

**Usage:**
```bash
npm run migrate:create -- add_phone_number_to_users   # creates src/migrations/<timestamp>-add_phone_number_to_users.ts
npm run migrate:status                                # lists applied / pending migrations
npm run migrate:up                                    # applies all pending migrations
npm run migrate:down                                  # rolls back the last applied migration
```

**Rules:**

- Never edit a migration that has already been applied — create a new one.
- Always write a `down` that exactly reverses `up`.
- Use the database collection names (from `@@map`), not the Prisma model names.
- Run migrations against a development database first.

## Step 12: Security

**Action:** Add security headers, rate limiting, a body size limit, and input sanitization in `src/app.ts`.

**Commands to run:**
```bash
npm install helmet express-rate-limit express-mongo-sanitize xss cors
npm install -D @types/cors
```

**Package choices (Express 5):**

| Package | Used | Why |
|---|---|---|
| `helmet` | Yes | Sets security headers (removes `X-Powered-By`, adds CSP, HSTS, `nosniff`, ...) |
| `cors` | Yes | Lets the React frontend (a different origin) call the API |
| `express-rate-limit` | Yes | Limits requests per IP |
| `express-mongo-sanitize` | Yes — its `sanitize()` function only | Its middleware assigns to `req.query`, which crashes on Express 5, so `sanitize()` is called by hand |
| `xss` (js-xss) | Yes | Maintained replacement for `xss-clean`, which is **deprecated** on npm |
| `xss-clean` | **No** | Deprecated and unmaintained |
| `hpp` | **No** | It mutates `req.query` in place, but Express 5 re-parses `req.query` on every access, so it has no effect. Duplicate query params (arrays) are already rejected by Zod (`z.string()` fails on an array) |

**Middleware order in `src/app.ts`:** `morgan` → `helmet` → `cors` → rate limiter → `express.json({ limit })` → sanitization → routes → 404 → global error handler.

```ts
import mongoSanitize from "express-mongo-sanitize";
import { rateLimit } from "express-rate-limit";
import helmet from "helmet";
import { FilterXSS } from "xss";

// Security HTTP headers
app.use(helmet());

// CORS — TEMPORARY: allows requests from any origin.
// Restrict to the React frontend's origin(s) before production.
app.use(cors());

// Max 100 requests per IP per hour on /api routes.
// Errors go through AppError so the response keeps the standard shape.
app.use(
  "/api",
  rateLimit({
    windowMs: 60 * 60 * 1000,
    limit: 100,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    handler: (_req, _res, next) => {
      next(new AppError(429, "Too many requests from this IP, please try again in an hour"));
    },
  }),
);

// Body parser with a size limit (DoS protection)
app.use(express.json({ limit: "10kb" }));

// Escapes all HTML in strings (empty whitelist = no tags allowed)
const xssFilter = new FilterXSS({ whiteList: {} });

const sanitizeXss = (value: unknown): unknown => {
  if (typeof value === "string") return xssFilter.process(value);
  if (Array.isArray(value)) return value.map(sanitizeXss);
  if (value !== null && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [key, sanitizeXss(item)]),
    );
  }
  return value;
};

// NoSQL injection (removes keys starting with "$" or containing ".") + XSS
app.use((req, _res, next) => {
  if (req.body !== null && typeof req.body === "object") {
    req.body = sanitizeXss(mongoSanitize.sanitize(req.body as Record<string, unknown>));
  }
  req.params = sanitizeXss(mongoSanitize.sanitize(req.params)) as Request["params"];
  // Express 5: req.query is a getter that re-parses the URL on every access,
  // so the sanitized copy is defined as an own property on the request.
  Object.defineProperty(req, "query", {
    value: sanitizeXss(mongoSanitize.sanitize({ ...req.query })),
    writable: true,
    enumerable: true,
    configurable: true,
  });
  next();
});
```

**Oversized bodies (`src/controllers/errorController.ts`):** `express.json()` throws an error with `type: "entity.too.large"` and `status: 413`. The global error handler converts it to `AppError(413, "Request body is too large")`; without this branch it would become a generic 500.

**Responses:**

| Case | Response |
|---|---|
| More than 100 `/api` requests per hour from one IP | `429` — "Too many requests from this IP, please try again in an hour" (plus `RateLimit` / `RateLimit-Policy` headers) |
| Body larger than 10kb | `413` — "Request body is too large" |
| `<script>` in a string | Stored escaped as `&lt;script&gt;` |
| `{ "$gt": "" }` in the body | `$gt` key removed before validation |

**Notes:**

- **XSS escaping changes stored text:** every `<`, `>` in any string field is stored escaped (including passwords). React already escapes output, so this is defense in depth.
- **Behind a proxy** (Nginx, a load balancer, Railway, Render, ...), add `app.set("trust proxy", 1)` so the rate limiter sees the client's real IP instead of the proxy's.
- **Headers are not sanitized** — changing headers (e.g. cookies, authorization) can break them.
- **CORS** currently allows **any** origin (`Access-Control-Allow-Origin: *`). Before production, restrict it to the frontend's origin(s), e.g. `cors({ origin: env.CLIENT_URL })`. If the API later uses cookies, it also needs `credentials: true`, which does not work with `*`.
- **HTTP** is acceptable for local development only; production must be served over HTTPS (usually handled by the hosting platform).

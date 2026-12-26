# Audit Log API Integration Guide

The frontend contract for the Audit Log APIs: the paginated list and the CSV export. Paths are relative to the backend origin (e.g. `http://localhost:5000`).

Base path: `/api/v1/audit-logs`

TypeScript types for every request and response are in [`src/response-types/auditLogResponseType.ts`](../../src/response-types/auditLogResponseType.ts). Copy that file into the frontend project as it is: it has no imports.

---

## 1. General Rules

- **Response envelope.** Every JSON response, success or error, has the shape `{ "status": "success" | "fail" | "error", "message": "...", "data": { ... } | null }`. `status` is `fail` for a `4xx` and `error` for a `5xx`. The CSV export is the one response that is not JSON (section 5).
- **Signed in, administrators only.** Both endpoints need the `accessToken` cookie, so send requests with credentials included (`fetch(url, { credentials: "include" })`). Other roles get `403`. See the [Auth guide](./authApiIntegrationGuide.md) for sign-in, token rotation and inactive accounts.

  | Status | Message                                             | When                                                  |
  | ------ | --------------------------------------------------- | ----------------------------------------------------- |
  | `401`  | `You are not logged in. Please sign in to continue` | No `accessToken` cookie                               |
  | `401`  | `Invalid or expired access token`                   | Rotate the tokens, then retry once                    |
  | `401`  | `This account is inactive`                          | The account was deactivated; send the user to sign in |
  | `403`  | `You do not have permission to perform this action` | The user is not an `administrator`                    |

- **Origin check and rate limit.** As for every API: a request from an origin that is not allowed gets `403 Request origin is not allowed`, and all `/api` routes together allow 100 requests per IP per 30 minutes (`429`). Details in the [Auth guide](./authApiIntegrationGuide.md#1-general-rules).
- **Strict validation.** An invalid or unknown query parameter returns `400 Validation failed`, with every problem in `data.errors[{ field, message }]` (`field` is `""` for an unknown parameter).
- **Read-only and append-only.** Logs are written by the server when a tracked action succeeds (e.g. a sign-in, a created company). They are never edited or deleted, and there is no API to create, change or delete one.
- **IDs and dates.** Ids are 24-character hexadecimal strings under `_id`. Dates are ISO 8601 strings in UTC.
- **The actor.** Each log carries the user who did the action as `actorUserDetails`, and `actorUserId` is then left out: read the actor's id from `actorUserDetails._id`. `actorUserDetails` is `null` when a log has no actor (a system action) or the actor no longer exists. Every action recorded today has an actor: even the server ending an inactive account's session records that user as the actor.

---

## 2. Endpoints Overview

| Method | Endpoint                    | Description                                          |
| ------ | --------------------------- | ---------------------------------------------------- |
| `GET`  | `/api/v1/audit-logs`        | List audit logs, with search, filters and pagination |
| `GET`  | `/api/v1/audit-logs/export` | Download every audit log as a CSV file               |

---

## 3. The Audit Log Record

| Field              | Type             | Description                                                         |
| ------------------ | ---------------- | ------------------------------------------------------------------- |
| `_id`              | `string`         | The log's id                                                        |
| `area`             | `AuditLogArea`   | The part of the app the action belongs to (list below)              |
| `action`           | `string`         | Short title, e.g. `Company created`                                 |
| `description`      | `string`         | What happened, naming the affected record                           |
| `createdAt`        | `string`         | When it happened. Logs are never edited, so there is no `updatedAt` |
| `actorUserDetails` | `object \| null` | The user who did it (below), or `null` when there is no actor       |

**Areas** (`AuditLogArea`), with the actions recorded so far:

| Area                          | Actions                                                                                                                                    |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `auth`                        | `Signed in`, `Signed out` (a logout, or the server ending an inactive account's session)                                                   |
| `companies`                   | `Company created`, `Company updated`, `Company deleted`                                                                                    |
| `clients`                     | `Client created`, `Client updated`, `Client status updated`, `Client deleted`                                                              |
| `contracts`                   | `Contract created`, `Contract updated`, `Contract deleted`                                                                                 |
| `sorLines`                    | `SOR line created`, `SOR line updated`, `SOR line deleted`                                                                                 |
| `users`                       | `User created`, `User updated`, `User deleted`, `User account status updated`, `User hourly rate updated`, `User inspector status updated` |
| `roofingGangSettings`         | `Roofing gang setting saved`, `Roofing gang setting updated`                                                                               |
| `scaffoldingGangSettings`     | `Scaffolding gang setting saved`, `Scaffolding gang setting updated`                                                                       |
| `gangs`                       | `Gang created`, `Gang updated`, `Gang leader cover updated`, `Gang member cover updated`, `Gang deleted`                                   |
| `priorityRules`               | `Priority rule created`, `Priority rule updated`, `Priority rule deleted`                                                                  |
| `variationRules`              | `Variation rule created`, `Variation rule updated`, `Variation rule status updated`, `Variation rule deleted`                              |
| `roofingRiskAssessments`      | `Roofing risk assessment created`, `Roofing risk assessment updated`, `Roofing risk assessment deleted`                                    |
| `roofingMethodStatements`     | `Roofing method statement created`, `Roofing method statement updated`, `Roofing method statement deleted`                                 |
| `scaffoldingRiskAssessments`  | `Scaffolding risk assessment created`, `Scaffolding risk assessment updated`, `Scaffolding risk assessment deleted`                        |
| `scaffoldingMethodStatements` | `Scaffolding method statement created`, `Scaffolding method statement updated`, `Scaffolding method statement deleted`                     |
| `jobs`                        | `Job created`, `Job updated`, `Job assigned to gang`, `Job deleted`                                                                        |
| `jobVisits`                   | `Job visit created`, `Job visit updated`, `Job visit deleted`                                                                              |
| `materialCategories`          | `Material category created`, `Material category updated`, `Material category deleted`                                                      |
| `suppliers`                   | `Supplier created`, `Supplier updated`, `Supplier deleted`                                                                                 |
| `materials`                   | `Material created`, `Material updated`, `Material deleted`                                                                                 |
| `vans`                        | `Van created`, `Van updated`, `Van deleted`                                                                                                |
| `vanStocks`                   | `Van restocked`, `Van stock corrected`                                                                                                     |

More areas are added as new modules are built. A value is never renamed or removed once logs use it.

**The actor** (`actorUserDetails`) is the whole stored user without its secrets: `_id`, `fullName`, `email`, `employeeId`, `accountStatus`, `role`, `companyId`, `hourlyRateInPence`, `hourlyRateHistory`, `isInspector`, `createdAt` and `updatedAt`. Only administrators can read logs, so pay is included. The company is not looked up: `companyId` is the id only. In `hourlyRateHistory`, `changedByUserId` is the id only too.

---

## 4. List Audit Logs

`GET /api/v1/audit-logs`

### Query parameters

All are optional.

| Parameter     | Type            | Default     | Description                                                                                                                                                         |
| ------------- | --------------- | ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `search`      | `string`        | none        | Case-insensitive; matches part of `action` or `description`. Special characters match literally. Leave it out rather than sending it empty: `search=` returns `400` |
| `area`        | `AuditLogArea`  | none        | Only logs of this area                                                                                                                                              |
| `actorUserId` | `string`        | none        | A user's `_id`: only the logs of that user                                                                                                                          |
| `page`        | integer `>= 1`  | `1`         | Page number                                                                                                                                                         |
| `limit`       | integer `>= 1`  | `10`        | Logs per page                                                                                                                                                       |
| `sortBy`      | `string`        | `createdAt` | Field to sort on. Any field name is accepted; `createdAt`, `area` and `action` are the useful ones                                                                  |
| `sortOrder`   | `asc` \| `desc` | `desc`      | `desc` is newest first                                                                                                                                              |

Example: `GET /api/v1/audit-logs?area=companies&search=roofing&page=1&limit=20`

Filters and the search combine (all must match). Logs with the same `sortBy` value keep a stable order across pages.

### Success: `200`

```json
{
  "status": "success",
  "message": "Audit logs retrieved successfully",
  "data": {
    "auditLogs": [
      {
        "_id": "6755a1c2e4b0a1b2c3d4e5f6",
        "area": "companies",
        "action": "Company created",
        "description": "The company Houston Group Roofing Ltd was created",
        "createdAt": "2026-12-08T10:00:00.000Z",
        "actorUserDetails": {
          "_id": "673f443b2fcf79db12a34567",
          "fullName": "System Administrator",
          "email": "admin@example.com",
          "employeeId": null,
          "accountStatus": "active",
          "role": "administrator",
          "companyId": null,
          "hourlyRateInPence": null,
          "hourlyRateHistory": [],
          "isInspector": false,
          "createdAt": "2026-11-21T15:30:00.000Z",
          "updatedAt": "2026-12-08T09:55:00.000Z"
        }
      },
      {
        "_id": "6755a1c2e4b0a1b2c3d4e5f7",
        "area": "auth",
        "action": "Signed out",
        "description": "Jane Planner (jane.planner@example.com) was signed out because the account is inactive",
        "createdAt": "2026-12-08T09:00:00.000Z",
        "actorUserDetails": {
          "_id": "673f443b2fcf79db12a34568",
          "fullName": "Jane Planner",
          "email": "jane.planner@example.com",
          "employeeId": null,
          "accountStatus": "inactive",
          "role": "roofingPlanner",
          "companyId": "673f443b2fcf79db12a34560",
          "hourlyRateInPence": null,
          "hourlyRateHistory": [],
          "isInspector": false,
          "createdAt": "2026-11-21T15:30:00.000Z",
          "updatedAt": "2026-12-08T08:59:00.000Z"
        }
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 10,
      "totalDocuments": 2,
      "totalPages": 1,
      "hasNextPage": false,
      "hasPrevPage": false
    }
  }
}
```

No matching logs is not an error: `auditLogs` is `[]` and `totalDocuments` is `0`. That includes an `actorUserId` of a user who has no logs or does not exist. A `page` past the last one also returns an empty `auditLogs`, with the real totals.

### Errors

| Status | Message             | When                                                                                                                                                                                                              |
| ------ | ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `400`  | `Validation failed` | `actorUserId` is not a 24-character hex id (`Invalid actor user ID format`), an unknown `area`, a `page` or `limit` that is not an integer `>= 1`, a `sortOrder` other than `asc`/`desc`, or an unknown parameter |

Plus the `401`/`403` errors in section 1.

---

## 5. Export Every Audit Log as CSV

`GET /api/v1/audit-logs/export`

No parameters. Downloads **every** log, oldest first, as one CSV file. There are no filters: use the list (section 4) for a filtered view.

### Success: `200`

The response is the file, not JSON:

| Header                | Value                                   |
| --------------------- | --------------------------------------- |
| `Content-Type`        | `text/csv; charset=utf-8`               |
| `Content-Disposition` | `attachment; filename="audit-logs.csv"` |

```csv
When (createdAt),Actor,Area,Action,Description
"2026-12-08T09:00:00.000Z","Jane Planner","auth","Signed out","Jane Planner (jane.planner@example.com) was signed out because the account is inactive"
"2026-12-08T10:00:00.000Z","System Administrator","companies","Company created","The company Houston Group Roofing Ltd was created"
```

- **Columns:** `When (createdAt)` (UTC, ISO 8601), `Actor` (the user's full name, or `System` when there is no actor), `Area`, `Action`, `Description`.
- **Format:** every value is in double quotes (a `"` inside a value is doubled), and lines end with `\r\n`. The file starts with a UTF-8 byte order mark so Excel shows accents and `£` correctly.
- **Spreadsheet safety:** a value starting with `=`, `+`, `-` or `@` gets a leading `'`, so a spreadsheet shows it as text instead of running it as a formula.
- **Streaming:** the file is sent in batches of 1,000 logs while it is read, so a large export starts quickly and the server never holds all logs at once.

### Downloading it from the frontend

The cookie and the `Origin` header must be sent, so download with `fetch` rather than a plain link, and check the `Content-Type` before saving:

```ts
const response = await fetch(`${API_URL}/api/v1/audit-logs/export`, {
  credentials: "include",
});

if (!response.headers.get("Content-Type")?.startsWith("text/csv")) {
  // An error before the download started: a normal JSON error response
  const error = await response.json();
  throw new Error(error.message);
}

const blob = await response.blob();
const url = URL.createObjectURL(blob);
const link = document.createElement("a");
link.href = url;
link.download = "audit-logs.csv";
link.click();
URL.revokeObjectURL(url);
```

### Errors

- **Before the download starts:** the normal JSON errors, i.e. the `401`/`403` in section 1, `429`, or a `500` if the first batch cannot be read.
- **After the download has started:** the status is already `200` and cannot change, so the server cuts the connection. `response.blob()` then rejects (a network error), and the file must not be saved. Retry the export.

# Scaffolding Method Statement API Integration Guide

The frontend contract for the Scaffolding Method Statement APIs: create, list, update and delete the steps of the scaffolding RAMS method statement, the order in which each kind of scaffolding work (erection, alteration, dismantling) is done. Paths are relative to the backend origin (e.g. `http://localhost:5000`).

Base path: `/api/v1/scaffolding-method-statements`

TypeScript types for every request and response are in [`src/response-types/scaffoldingMethodStatementResponseType.ts`](../../src/response-types/scaffoldingMethodStatementResponseType.ts). Copy that file into the frontend project as it is: it has no imports.

---

## 1. General Rules

- **Response envelope.** Every response, success or error, has the shape `{ "status": "success" | "fail" | "error", "message": "...", "data": { ... } | null }`. `status` is `fail` for a `4xx` and `error` for a `5xx`.
- **Signed in.** Every endpoint needs the `accessToken` cookie, so send requests with credentials included (`fetch(url, { credentials: "include" })`). Any signed-in user can **list** the steps; only an `administrator` can **create, update or delete** them (`403` otherwise). See the [Auth guide](./authApiIntegrationGuide.md) for sign-in, token rotation and inactive accounts.

  | Status | Message                                             | When                                                             |
  | ------ | --------------------------------------------------- | ---------------------------------------------------------------- |
  | `401`  | `You are not logged in. Please sign in to continue` | No `accessToken` cookie                                          |
  | `401`  | `Invalid or expired access token`                   | Rotate the tokens, then retry once                               |
  | `401`  | `This account is inactive`                          | The account was deactivated; send the user to sign in            |
  | `403`  | `You do not have permission to perform this action` | Create, update or delete by a user who is not an `administrator` |

- **Origin check and rate limit.** As for every API: a request from an origin that is not allowed gets `403 Request origin is not allowed`, and all `/api` routes together allow 100 requests per IP per 30 minutes (`429`). Details in the [Auth guide](./authApiIntegrationGuide.md#1-general-rules).
- **Strict validation.** A missing, invalid or unknown field or query parameter returns `400 Validation failed`, with every problem in `data.errors[{ field, message }]`. `field` is `""` for an error about the whole body or query, such as an unknown field or an empty update.
- **Request body.** Send `Content-Type: application/json`. Malformed JSON returns `400 Invalid JSON in request body`; a body over 10 kB returns `413 Request body is too large`.
- **IDs and dates.** Ids are 24-character hexadecimal strings under `_id`. Dates are ISO 8601 strings in UTC.
- **No single read.** There is no endpoint for one step: read it from the list, or from the response of a create or update.
- **Used steps cannot be deleted.** Every new job visit of this type copies the active steps. A step that any visit copied cannot be deleted (`400`): set its `status` to `inactive` instead. Editing a step never changes the copies already on visits.
- **Delete is permanent.** A deleted step cannot be restored. To hide a step but keep it, set its `status` to `inactive`.
- **Audit log.** A successful create, update or delete is recorded on the server (area `scaffoldingMethodStatements`). This changes no request or response.

---

## 2. Endpoints Overview

| Method   | Endpoint                                    | Who                | Description                                           |
| -------- | ------------------------------------------- | ------------------ | ----------------------------------------------------- |
| `POST`   | `/api/v1/scaffolding-method-statements`     | Administrators     | Create a step                                         |
| `GET`    | `/api/v1/scaffolding-method-statements`     | Any signed-in user | List steps in step order, with search, filter, paging |
| `PATCH`  | `/api/v1/scaffolding-method-statements/:id` | Administrators     | Update one or more fields of a step                   |
| `DELETE` | `/api/v1/scaffolding-method-statements/:id` | Administrators     | Delete a step                                         |

---

## 3. The Method Statement Step

```json
{
  "_id": "6757a7c8e4b0a1b2c3d4e900",
  "activityType": "erection",
  "stepOrder": 1,
  "title": "Set up edge protection",
  "description": "Fit guard rails and toe boards on every open edge before work starts",
  "status": "active",
  "createdAt": "2026-12-09T10:00:00.000Z",
  "updatedAt": "2026-12-09T10:00:00.000Z"
}
```

| Field                    | Type                      | Description                                                                                 |
| ------------------------ | ------------------------- | ------------------------------------------------------------------------------------------- |
| `_id`                    | `string`                  | The step's id                                                                               |
| `activityType`           | `ScaffoldingActivityType` | The kind of scaffolding work the step belongs to: `erection`, `alteration` or `dismantling` |
| `stepOrder`              | `number`                  | Position of the step in the method, a whole number 1 to 1000                                |
| `title`                  | `string`                  | Short name of the step. Not unique                                                          |
| `description`            | `string \| null`          | Details of the step; `null` when not set                                                    |
| `status`                 | `"active" \| "inactive"`  | Default `active`                                                                            |
| `createdAt`, `updatedAt` | `string`                  | When it was created and last changed                                                        |

**Each kind of work has its own method.** List one with `?activityType=erection` (sorted by `stepOrder` by default). `stepOrder` is not checked per kind: steps of different kinds can share a number.

**`stepOrder` is not unique.** Two steps can have the same number, so reordering never fails: move a step by updating its `stepOrder`, and no other step changes. Steps with the same number are listed in the order they were created (in the default ascending sort). Gaps are allowed: numbering `10`, `20`, `30` leaves room to insert a step later without renumbering.

---

## 4. Create a Step

`POST /api/v1/scaffolding-method-statements`

### Request body

| Field          | Required | Rules                                     |
| -------------- | -------- | ----------------------------------------- |
| `activityType` | Yes      | `erection`, `alteration` or `dismantling` |
| `stepOrder`    | Yes      | Whole number `1` to `1000`                |
| `title`        | Yes      | Not empty                                 |
| `description`  | No       | Not empty if sent; left out → `null`      |
| `status`       | No       | `active` or `inactive`; default `active`  |

Every string is trimmed first, so `"  "` counts as empty. To leave `description` unset, leave it out: an empty string or `null` returns `400` here (only Update accepts `null`). `stepOrder` must be a JSON number: `"2"` returns `400`.

```json
{
  "activityType": "erection",
  "stepOrder": 1,
  "title": "Set up edge protection",
  "description": "Fit guard rails and toe boards on every open edge before work starts"
}
```

### Success: `201`

```json
{
  "status": "success",
  "message": "Scaffolding method statement created successfully",
  "data": {
    "scaffoldingMethodStatement": {
      "_id": "6757a7c8e4b0a1b2c3d4e900",
      "activityType": "erection",
      "stepOrder": 1,
      "title": "Set up edge protection",
      "description": "Fit guard rails and toe boards on every open edge before work starts",
      "status": "active",
      "createdAt": "2026-12-09T10:00:00.000Z",
      "updatedAt": "2026-12-09T10:00:00.000Z"
    }
  }
}
```

### Errors

`400 Validation failed`, with these field messages:

| Field          | Message                                                                                                                                            |
| -------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| `activityType` | `Invalid option: expected one of "erection"\|"alteration"\|"dismantling"` (left out, `null` or unknown)                                            |
| `stepOrder`    | `Step order must be a whole number` (left out, not a number, or a decimal), `Step order must be at least 1`, `Step order cannot be more than 1000` |
| `title`        | `Title is required` (empty), `Invalid input: expected string, received undefined` (left out)                                                       |
| `description`  | `Description cannot be empty`, `Invalid input: expected string, received null`                                                                     |
| `status`       | `Invalid option: expected one of "active"\|"inactive"`                                                                                             |
| `""`           | `Unrecognized key: "<name>"` (an unknown field)                                                                                                    |

---

## 5. List Steps

`GET /api/v1/scaffolding-method-statements`

Unlike most lists, this one is sorted by **`stepOrder` ascending** by default, the order the work is done.

### Query parameters

All are optional.

| Parameter      | Type                                        | Default     | Description                                                                                                                                                        |
| -------------- | ------------------------------------------- | ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `search`       | `string`                                    | none        | Case-insensitive; matches part of `title` or `description`. Special characters match literally. Leave it out rather than sending it empty: `search=` returns `400` |
| `activityType` | `erection` \| `alteration` \| `dismantling` | none        | Only steps of this kind of work                                                                                                                                    |
| `status`       | `active` \| `inactive`                      | none        | Only steps with this status                                                                                                                                        |
| `page`         | integer `>= 1`                              | `1`         | Page number                                                                                                                                                        |
| `limit`        | integer `1` to `100`                        | `10`        | Steps per page                                                                                                                                                     |
| `sortBy`       | `stepOrder` \| `createdAt` \| `title`       | `stepOrder` | Field to sort on                                                                                                                                                   |
| `sortOrder`    | `asc` \| `desc`                             | `asc`       | `asc` is first step first (or oldest first, or A to Z)                                                                                                             |

Example: `GET /api/v1/scaffolding-method-statements?activityType=erection&status=active&limit=100`

The filters and the search combine (all must match). Steps with the same `sortBy` value keep a stable order across pages. Sorting by `title` is case-sensitive: capitals come before lowercase letters.

### Success: `200`

```json
{
  "status": "success",
  "message": "Scaffolding method statements retrieved successfully",
  "data": {
    "scaffoldingMethodStatements": [
      {
        "_id": "6757a7c8e4b0a1b2c3d4e900",
        "activityType": "erection",
        "stepOrder": 1,
        "title": "Set up edge protection",
        "description": "Fit guard rails and toe boards on every open edge before work starts",
        "status": "active",
        "createdAt": "2026-12-09T10:00:00.000Z",
        "updatedAt": "2026-12-09T10:00:00.000Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 10,
      "totalDocuments": 1,
      "totalPages": 1,
      "hasNextPage": false,
      "hasPrevPage": false
    }
  }
}
```

No match is not an error: `scaffoldingMethodStatements` is `[]` and `totalDocuments` is `0`. A `page` past the last one also returns an empty list, with the real totals.

### Errors

| Status | Message             | When                                                                                                                                                                                                          |
| ------ | ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `400`  | `Validation failed` | An empty `search`, an unknown `status`, a `page` that is not an integer `>= 1`, a `limit` outside `1` to `100`, an unknown `activityType`, a `sortBy` or `sortOrder` not in the list, or an unknown parameter |

---

## 6. Update a Step

`PATCH /api/v1/scaffolding-method-statements/:id`

Send only the fields to change, at least one. The fields and rules are those of [Create](#4-create-a-step), all optional, with one addition: **`description: null` clears the description**. `activityType`, `stepOrder` and `title` cannot be cleared. Changing `activityType` moves the step to the method of that kind of work.

```json
{ "stepOrder": 2, "description": null }
```

### Success: `200`

The message is `Scaffolding method statement updated successfully`, and `data.scaffoldingMethodStatement` is the whole updated step, with the same shape as in [Create](#success-201).

### Errors

| Status | Message                                                                                         | When                               |
| ------ | ----------------------------------------------------------------------------------------------- | ---------------------------------- |
| `400`  | `Validation failed`                                                                             | See below                          |
| `404`  | `The selected scaffolding method statement was not found. Refresh the list and select it again` | No step has this id (e.g. deleted) |

Field messages are those of Create, except `Title cannot be empty` for an empty title. An empty body returns `At least one field must be provided for update` (with `field: ""`), and a badly formed `:id` returns `Invalid scaffolding method statement ID format`.

---

## 7. Delete a Step

`DELETE /api/v1/scaffolding-method-statements/:id`

No body. The other steps keep their `stepOrder`, so deleting a step leaves a gap in the numbering.

### Success: `200`

```json
{
  "status": "success",
  "message": "Scaffolding method statement deleted successfully",
  "data": null
}
```

### Errors

| Status | Message                                                                                                                           | When                                                                                  |
| ------ | --------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| `400`  | `Validation failed`                                                                                                               | `:id` is not a 24-character hex id (`Invalid scaffolding method statement ID format`) |
| `400`  | `This scaffolding method statement cannot be deleted because <n> job visit(s) use it. Make it inactive instead`, `data.jobVisits` | A job visit copied this step                                                          |
| `404`  | `The selected scaffolding method statement was not found. Refresh the list and select it again`                                   | No step has this id, e.g. it was already deleted                                      |

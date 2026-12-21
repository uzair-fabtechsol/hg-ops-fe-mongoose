# Scaffolding Risk Assessment API Integration Guide

The frontend contract for the Scaffolding Risk Assessment APIs: create, list, update and delete the risk checks of the scaffolding RAMS. Each check is a hazard and a yes/no question about it, for one or more kinds of scaffolding work. Paths are relative to the backend origin (e.g. `http://localhost:5000`).

Base path: `/api/v1/scaffolding-risk-assessments`

TypeScript types for every request and response are in [`src/response-types/scaffoldingRiskAssessmentResponseType.ts`](../../src/response-types/scaffoldingRiskAssessmentResponseType.ts). Copy that file into the frontend project as it is: it has no imports.

---

## 1. General Rules

- **Response envelope.** Every response, success or error, has the shape `{ "status": "success" | "fail" | "error", "message": "...", "data": { ... } | null }`. `status` is `fail` for a `4xx` and `error` for a `5xx`.
- **Signed in.** Every endpoint needs the `accessToken` cookie, so send requests with credentials included (`fetch(url, { credentials: "include" })`). Any signed-in user can **list** the checks; only an `administrator` can **create, update or delete** them (`403` otherwise). See the [Auth guide](./authApiIntegrationGuide.md) for sign-in, token rotation and inactive accounts.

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
- **No single read.** There is no endpoint for one check: read it from the list, or from the response of a create or update.
- **Used checks cannot be deleted.** Every new job visit of this type copies the active checks. A check that any visit copied cannot be deleted (`400`): set its `status` to `inactive` instead. Editing a check never changes the copies already on visits.
- **Delete is permanent.** A deleted check cannot be restored. To hide a check but keep it, set its `status` to `inactive`.
- **Audit log.** A successful create, update or delete is recorded on the server (area `scaffoldingRiskAssessments`). This changes no request or response.

---

## 2. Endpoints Overview

| Method   | Endpoint                                   | Who                | Description                                 |
| -------- | ------------------------------------------ | ------------------ | ------------------------------------------- |
| `POST`   | `/api/v1/scaffolding-risk-assessments`     | Administrators     | Create a check                              |
| `GET`    | `/api/v1/scaffolding-risk-assessments`     | Any signed-in user | List checks, with search, filter and paging |
| `PATCH`  | `/api/v1/scaffolding-risk-assessments/:id` | Administrators     | Update one or more fields of a check        |
| `DELETE` | `/api/v1/scaffolding-risk-assessments/:id` | Administrators     | Delete a check                              |

---

## 3. The Scaffolding Risk Assessment

```json
{
  "_id": "6756f6b7e4b0a1b2c3d4e800",
  "activityTypes": ["erection", "dismantling"],
  "hazardTitle": "Working at height",
  "questionText": "Is edge protection in place on every open edge?",
  "helpText": "Check guard rails and toe boards on all sides",
  "isCritical": true,
  "isPhotoRequired": true,
  "status": "active",
  "createdAt": "2026-12-09T10:00:00.000Z",
  "updatedAt": "2026-12-09T10:00:00.000Z"
}
```

| Field                    | Type                        | Description                                                                                                                                    |
| ------------------------ | --------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `_id`                    | `string`                    | The check's id                                                                                                                                 |
| `activityTypes`          | `ScaffoldingActivityType[]` | The kinds of scaffolding work the check applies to: one or more of `erection`, `alteration` or `dismantling`, no duplicates, in the order sent |
| `hazardTitle`            | `string`                    | The risk being checked, e.g. working at height. Not unique                                                                                     |
| `questionText`           | `string`                    | The yes/no question asked about it                                                                                                             |
| `helpText`               | `string \| null`            | Extra guidance for whoever answers; `null` when not set                                                                                        |
| `isCritical`             | `boolean`                   | `true`: a "No" answer is a critical failure. Default `false`                                                                                   |
| `isPhotoRequired`        | `boolean`                   | `true`: the answer needs a photo. Default `false`                                                                                              |
| `status`                 | `"active" \| "inactive"`    | Default `active`                                                                                                                               |
| `createdAt`, `updatedAt` | `string`                    | When it was created and last changed                                                                                                           |

---

## 4. Create a Check

`POST /api/v1/scaffolding-risk-assessments`

### Request body

| Field             | Required | Rules                                                                           |
| ----------------- | -------- | ------------------------------------------------------------------------------- |
| `activityTypes`   | Yes      | Array of `erection`, `alteration` or `dismantling`; at least one, no duplicates |
| `hazardTitle`     | Yes      | Not empty                                                                       |
| `questionText`    | Yes      | Not empty                                                                       |
| `helpText`        | No       | Not empty if sent; left out → `null`                                            |
| `isCritical`      | No       | `true` or `false`; default `false`                                              |
| `isPhotoRequired` | No       | `true` or `false`; default `false`                                              |
| `status`          | No       | `active` or `inactive`; default `active`                                        |

Every string is trimmed first, so `"  "` counts as empty. To leave `helpText` unset, leave it out: an empty string or `null` returns `400` here (only Update accepts `null`). The flags must be JSON booleans: `"true"` or `1` returns `400`.

```json
{
  "activityTypes": ["erection", "dismantling"],
  "hazardTitle": "Working at height",
  "questionText": "Is edge protection in place on every open edge?",
  "helpText": "Check guard rails and toe boards on all sides",
  "isCritical": true,
  "isPhotoRequired": true
}
```

### Success: `201`

```json
{
  "status": "success",
  "message": "Scaffolding risk assessment created successfully",
  "data": {
    "scaffoldingRiskAssessment": {
      "_id": "6756f6b7e4b0a1b2c3d4e800",
      "activityTypes": ["erection", "dismantling"],
      "hazardTitle": "Working at height",
      "questionText": "Is edge protection in place on every open edge?",
      "helpText": "Check guard rails and toe boards on all sides",
      "isCritical": true,
      "isPhotoRequired": true,
      "status": "active",
      "createdAt": "2026-12-09T10:00:00.000Z",
      "updatedAt": "2026-12-09T10:00:00.000Z"
    }
  }
}
```

### Errors

`400 Validation failed`, with these field messages:

| Field                           | Message                                                                                                                                                                     |
| ------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `activityTypes`                 | `Select at least one activity type` (`[]`), `Duplicate activity types are not allowed`, `Invalid input: expected array, received <type>` (left out, `null` or not an array) |
| `activityTypes.<n>`             | `Invalid option: expected one of "erection"\|"alteration"\|"dismantling"` (the `n`th type is unknown, counted from 0)                                                       |
| `hazardTitle`                   | `Hazard title is required` (empty)                                                                                                                                          |
| `questionText`                  | `Question text is required` (empty)                                                                                                                                         |
| `hazardTitle`, `questionText`   | `Invalid input: expected string, received undefined` (left out)                                                                                                             |
| `helpText`                      | `Help text cannot be empty`, `Invalid input: expected string, received null`                                                                                                |
| `isCritical`, `isPhotoRequired` | `Invalid input: expected boolean, received <type>`                                                                                                                          |
| `status`                        | `Invalid option: expected one of "active"\|"inactive"`                                                                                                                      |
| `""`                            | `Unrecognized key: "<name>"` (an unknown field)                                                                                                                             |

---

## 5. List Checks

`GET /api/v1/scaffolding-risk-assessments`

### Query parameters

All are optional.

| Parameter      | Type                                           | Default     | Description                                                                                                                                                                           |
| -------------- | ---------------------------------------------- | ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `search`       | `string`                                       | none        | Case-insensitive; matches part of `hazardTitle`, `questionText` or `helpText`. Special characters match literally. Leave it out rather than sending it empty: `search=` returns `400` |
| `activityType` | `erection` \| `alteration` \| `dismantling`    | none        | Only checks whose `activityTypes` contain this type. One type per request                                                                                                             |
| `status`       | `active` \| `inactive`                         | none        | Only checks with this status                                                                                                                                                          |
| `page`         | integer `>= 1`                                 | `1`         | Page number                                                                                                                                                                           |
| `limit`        | integer `1` to `100`                           | `10`        | Checks per page                                                                                                                                                                       |
| `sortBy`       | `createdAt` \| `hazardTitle` \| `questionText` | `createdAt` | Field to sort on                                                                                                                                                                      |
| `sortOrder`    | `asc` \| `desc`                                | `desc`      | `desc` is newest first                                                                                                                                                                |

Example: `GET /api/v1/scaffolding-risk-assessments?activityType=erection&status=active&search=height&sortBy=hazardTitle&sortOrder=asc`

The filters and the search combine (all must match). Checks with the same `sortBy` value keep a stable order across pages. Sorting by text is case-sensitive: capitals come before lowercase letters. `isCritical` and `isPhotoRequired` cannot be filtered on.

### Success: `200`

```json
{
  "status": "success",
  "message": "Scaffolding risk assessments retrieved successfully",
  "data": {
    "scaffoldingRiskAssessments": [
      {
        "_id": "6756f6b7e4b0a1b2c3d4e800",
        "activityTypes": ["erection", "dismantling"],
        "hazardTitle": "Working at height",
        "questionText": "Is edge protection in place on every open edge?",
        "helpText": "Check guard rails and toe boards on all sides",
        "isCritical": true,
        "isPhotoRequired": true,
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

No match is not an error: `scaffoldingRiskAssessments` is `[]` and `totalDocuments` is `0`. A `page` past the last one also returns an empty list, with the real totals.

### Errors

| Status | Message             | When                                                                                                                                                                                                          |
| ------ | ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `400`  | `Validation failed` | An empty `search`, an unknown `status`, a `page` that is not an integer `>= 1`, a `limit` outside `1` to `100`, an unknown `activityType`, a `sortBy` or `sortOrder` not in the list, or an unknown parameter |

---

## 6. Update a Check

`PATCH /api/v1/scaffolding-risk-assessments/:id`

Send only the fields to change, at least one. The fields and rules are those of [Create](#4-create-a-check), all optional, with one addition: **`helpText: null` clears the help text**. `activityTypes` replaces the whole list, so send every type the check should keep. `hazardTitle` and `questionText` cannot be cleared.

```json
{ "helpText": null, "isPhotoRequired": false }
```

### Success: `200`

The message is `Scaffolding risk assessment updated successfully`, and `data.scaffoldingRiskAssessment` is the whole updated check, with the same shape as in [Create](#success-201).

### Errors

| Status | Message                                                                                        | When                                |
| ------ | ---------------------------------------------------------------------------------------------- | ----------------------------------- |
| `400`  | `Validation failed`                                                                            | See below                           |
| `404`  | `The selected scaffolding risk assessment was not found. Refresh the list and select it again` | No check has this id (e.g. deleted) |

Field messages are those of Create, except for empty values: `Hazard title cannot be empty` and `Question text cannot be empty`. An empty body returns `At least one field must be provided for update` (with `field: ""`), and a badly formed `:id` returns `Invalid scaffolding risk assessment ID format`.

---

## 7. Delete a Check

`DELETE /api/v1/scaffolding-risk-assessments/:id`

No body.

### Success: `200`

```json
{
  "status": "success",
  "message": "Scaffolding risk assessment deleted successfully",
  "data": null
}
```

### Errors

| Status | Message                                                                                                                          | When                                                                                 |
| ------ | -------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| `400`  | `Validation failed`                                                                                                              | `:id` is not a 24-character hex id (`Invalid scaffolding risk assessment ID format`) |
| `400`  | `This scaffolding risk assessment cannot be deleted because <n> job visit(s) use it. Make it inactive instead`, `data.jobVisits` | A job visit copied this check                                                        |
| `404`  | `The selected scaffolding risk assessment was not found. Refresh the list and select it again`                                   | No check has this id, e.g. it was already deleted                                    |

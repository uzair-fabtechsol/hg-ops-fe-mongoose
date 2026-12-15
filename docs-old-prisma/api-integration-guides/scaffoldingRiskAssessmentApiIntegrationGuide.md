# Scaffolding Risk Assessment API Integration Guide

Frontend contract for the Scaffolding Risk Assessment APIs: the administrator's list of risk checks of the scaffolding RAMS. Paths are relative to the backend origin (e.g. `http://localhost:5000`).

Base path: `/api/v1/scaffolding-risk-assessments`

TypeScript definitions are in [`src/response-types/scaffoldingRiskAssessmentResponseType.ts`](../../src/response-types/scaffoldingRiskAssessmentResponseType.ts). Copy that file into your frontend project.

## General Rules

- **Response envelope**: `{ "status": "success" | "fail" | "error", "message": string, "data": object | null }`.
- **Content-Type**: `application/json`.
- **Authentication**: all endpoints require the `accessToken` cookie. `401` if missing or expired, or if the account is inactive (see the Auth API).
- **Permissions**: signed-in users can read; only administrators can create, update or delete (`403` otherwise).
- **Origin check and rate limit**: same as the Auth API.
- **Audit log**: successful creates, updates and deletes are recorded on the server, under the `scaffoldingRiskAssessments` area.
- **Activity types**: `erection`, `alteration` and `dismantling`. One check can apply to several of them.
- **Flags**: `isCritical` marks a check whose "No" answer is a critical failure; `isPhotoRequired` marks a check that asks for a photo. These APIs only store the flags.

## Endpoints

| Method   | Endpoint                                   | Description                                         |
| -------- | ------------------------------------------ | --------------------------------------------------- |
| `POST`   | `/api/v1/scaffolding-risk-assessments`     | Create a risk assessment (administrator only)       |
| `GET`    | `/api/v1/scaffolding-risk-assessments`     | List with search, filtering, sorting and pagination |
| `PATCH`  | `/api/v1/scaffolding-risk-assessments/:id` | Update (administrator only)                         |
| `DELETE` | `/api/v1/scaffolding-risk-assessments/:id` | Delete (administrator only)                         |

## Create

`POST /api/v1/scaffolding-risk-assessments`

| Field             | Type                                              | Rules                                          |
| ----------------- | ------------------------------------------------- | ---------------------------------------------- |
| `activityTypes`   | `("erection" \| "alteration" \| "dismantling")[]` | Required, at least one, no duplicates          |
| `hazardTitle`     | `string`                                          | Required, non-empty                            |
| `questionText`    | `string`                                          | Required, non-empty                            |
| `helpText`        | `string`                                          | Optional, non-empty. Stored as `null` if unset |
| `isCritical`      | `boolean`                                         | Optional, defaults to `false`                  |
| `isPhotoRequired` | `boolean`                                         | Optional, defaults to `false`                  |
| `status`          | `"active" \| "inactive"`                          | Optional, defaults to `active`                 |

```json
{
  "activityTypes": ["erection", "alteration", "dismantling"],
  "hazardTitle": "Falls from height",
  "questionText": "Is fall protection in place?",
  "helpText": "Check it before anyone goes up.",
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
      "id": "6756f1a2b3c4d5e6f7a8b903",
      "activityTypes": ["erection", "alteration", "dismantling"],
      "hazardTitle": "Falls from height",
      "questionText": "Is fall protection in place?",
      "helpText": "Check it before anyone goes up.",
      "isCritical": true,
      "isPhotoRequired": true,
      "status": "active",
      "createdAt": "2026-12-08T10:10:00.000Z",
      "updatedAt": "2026-12-08T10:10:00.000Z"
    }
  }
}
```

Invalid or missing fields, or undocumented fields, return `400 Validation failed`. Booleans must be JSON booleans, not strings.

## Get All

`GET /api/v1/scaffolding-risk-assessments`

Returns active and inactive records, newest first by default.

| Parameter      | Type                                          | Default     | Description                                                                 |
| -------------- | --------------------------------------------- | ----------- | --------------------------------------------------------------------------- |
| `search`       | `string`                                      | _(none)_    | Case-insensitive search across `hazardTitle`, `questionText` and `helpText` |
| `activityType` | `"erection" \| "alteration" \| "dismantling"` | _(none)_    | Only checks that apply to this activity                                     |
| `status`       | `"active" \| "inactive"`                      | _(none)_    | Filter by status; omit it to get all                                        |
| `page`         | `number`                                      | `1`         | Page number (integer >= 1)                                                  |
| `limit`        | `number`                                      | `10`        | Records per page (integer 1 to 100)                                         |
| `sortBy`       | `string`                                      | `createdAt` | One of `createdAt`, `hazardTitle` or `questionText`                         |
| `sortOrder`    | `string`                                      | `desc`      | `asc` or `desc`                                                             |

### Success: `200`

Each record has the same shape as in the create response.

```json
{
  "status": "success",
  "message": "Scaffolding risk assessments retrieved successfully",
  "data": {
    "scaffoldingRiskAssessments": [],
    "pagination": {
      "page": 1,
      "limit": 10,
      "totalDocuments": 0,
      "totalPages": 0,
      "hasNextPage": false,
      "hasPrevPage": false
    }
  }
}
```

## Update

`PATCH /api/v1/scaffolding-risk-assessments/:id`

Send at least one field. The fields follow the same rules as Create, but all are optional. `activityTypes` replaces the whole list. Send `"helpText": null` to clear the help text. Set `status` to activate or deactivate a record.

```json
{ "activityTypes": ["erection"] }
```

`200` with the updated record in `data.scaffoldingRiskAssessment` and the message `Scaffolding risk assessment updated successfully`.

## Delete

`DELETE /api/v1/scaffolding-risk-assessments/:id`

Removes the record permanently. Nothing else refers to it, so a delete is never blocked.

```json
{
  "status": "success",
  "message": "Scaffolding risk assessment deleted successfully",
  "data": null
}
```

## Errors

- **400 Validation failed**: `Invalid scaffolding risk assessment ID format`, an empty update body, invalid fields or undocumented fields.
- **401 / 403**: not signed in / not an administrator.
- **404** (update, delete): `The selected scaffolding risk assessment was not found. Refresh the list and select it again`.

# Roofing Method Statement API Integration Guide

Frontend contract for the Roofing Method Statement APIs: the administrator's ordered steps of the roofing RAMS. Each record is one step. Paths are relative to the backend origin (e.g. `http://localhost:5000`).

Base path: `/api/v1/roofing-method-statements`

TypeScript definitions are in [`src/response-types/roofingMethodStatementResponseType.ts`](../../src/response-types/roofingMethodStatementResponseType.ts). Copy that file into your frontend project.

## General Rules

- **Response envelope**: `{ "status": "success" | "fail" | "error", "message": string, "data": object | null }`.
- **Content-Type**: `application/json`.
- **Authentication**: all endpoints require the `accessToken` cookie. `401` if missing or expired, or if the account is inactive (see the Auth API).
- **Permissions**: signed-in users can read; only administrators can create, update or delete (`403` otherwise).
- **Origin check and rate limit**: same as the Auth API.
- **Audit log**: successful creates, updates and deletes are recorded on the server, under the `roofingMethodStatements` area.
- **Step order**: `stepOrder` is not unique and is never renumbered by the server. Two steps can have the same number, and their order between themselves is then not guaranteed.

## Endpoints

| Method   | Endpoint                                | Description                                         |
| -------- | --------------------------------------- | --------------------------------------------------- |
| `POST`   | `/api/v1/roofing-method-statements`     | Create a step (administrator only)                  |
| `GET`    | `/api/v1/roofing-method-statements`     | List with search, filtering, sorting and pagination |
| `PATCH`  | `/api/v1/roofing-method-statements/:id` | Update (administrator only)                         |
| `DELETE` | `/api/v1/roofing-method-statements/:id` | Delete (administrator only)                         |

## Create

`POST /api/v1/roofing-method-statements`

| Field         | Type                     | Rules                                          |
| ------------- | ------------------------ | ---------------------------------------------- |
| `stepOrder`   | `number`                 | Required, whole number from 1 to 1000          |
| `title`       | `string`                 | Required, non-empty                            |
| `description` | `string`                 | Optional, non-empty. Stored as `null` if unset |
| `status`      | `"active" \| "inactive"` | Optional, defaults to `active`                 |

```json
{
  "stepOrder": 1,
  "title": "Secure the work area",
  "description": "Set up barriers and warning signs below the roof before starting work."
}
```

### Success: `201`

```json
{
  "status": "success",
  "message": "Roofing method statement created successfully",
  "data": {
    "roofingMethodStatement": {
      "id": "6756f1a2b3c4d5e6f7a8b902",
      "stepOrder": 1,
      "title": "Secure the work area",
      "description": "Set up barriers and warning signs below the roof before starting work.",
      "status": "active",
      "createdAt": "2026-12-08T10:05:00.000Z",
      "updatedAt": "2026-12-08T10:05:00.000Z"
    }
  }
}
```

Invalid or missing fields, or undocumented fields, return `400 Validation failed`. `stepOrder` must be a JSON number, not a string.

## Get All

`GET /api/v1/roofing-method-statements`

Returns active and inactive steps, ordered by `stepOrder` ascending by default.

| Parameter   | Type                     | Default     | Description                                              |
| ----------- | ------------------------ | ----------- | -------------------------------------------------------- |
| `search`    | `string`                 | _(none)_    | Case-insensitive search across `title` and `description` |
| `status`    | `"active" \| "inactive"` | _(none)_    | Filter by status; omit it to get all                     |
| `page`      | `number`                 | `1`         | Page number (integer >= 1)                               |
| `limit`     | `number`                 | `10`        | Records per page (integer 1 to 100)                      |
| `sortBy`    | `string`                 | `stepOrder` | One of `stepOrder`, `createdAt` or `title`               |
| `sortOrder` | `string`                 | `asc`       | `asc` or `desc`                                          |

### Success: `200`

Each record has the same shape as in the create response.

```json
{
  "status": "success",
  "message": "Roofing method statements retrieved successfully",
  "data": {
    "roofingMethodStatements": [],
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

`PATCH /api/v1/roofing-method-statements/:id`

Send at least one field. The fields follow the same rules as Create, but all are optional. Send `"description": null` to clear the description. Set `status` to activate or deactivate a step.

```json
{ "stepOrder": 2 }
```

`200` with the updated record in `data.roofingMethodStatement` and the message `Roofing method statement updated successfully`.

## Delete

`DELETE /api/v1/roofing-method-statements/:id`

Removes the step permanently. Nothing else refers to it, so a delete is never blocked.

```json
{
  "status": "success",
  "message": "Roofing method statement deleted successfully",
  "data": null
}
```

## Errors

- **400 Validation failed**: `Invalid roofing method statement ID format`, an empty update body, invalid fields or undocumented fields.
- **401 / 403**: not signed in / not an administrator.
- **404** (update, delete): `The selected roofing method statement was not found. Refresh the list and select it again`.

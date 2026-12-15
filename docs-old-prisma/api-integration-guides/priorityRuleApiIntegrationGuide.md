# Priority Rule API Integration Guide

Frontend contract for the Priority Rule APIs. Paths are relative to the backend origin (e.g. `http://localhost:5000`).

Base path: `/api/v1/priority-rules`

TypeScript definitions are in [`src/response-types/priorityRuleResponseType.ts`](../../src/response-types/priorityRuleResponseType.ts). Copy that file into your frontend project.

## General Rules

- **Response envelope**: `{ "status": "success" | "fail" | "error", "message": string, "data": object | null }`.
- **Content-Type**: `application/json`.
- **Authentication**: all endpoints require the `accessToken` cookie. `401` if missing or expired, or if the account is inactive (see the Auth API).
- **Permissions**: signed-in users can read priority rules; only administrators can create, update and delete them.
- **Origin check and rate limit**: same as the Auth API.
- **Audit log**: successful creates, updates and deletes are recorded on the server. Reads and failed requests are not. This changes no request or response.
- **Target days**: send a positive whole number.

## Endpoints

| Method   | Endpoint                     | Description                                                |
| -------- | ---------------------------- | ---------------------------------------------------------- |
| `POST`   | `/api/v1/priority-rules`     | Create a priority rule (administrator only)                |
| `GET`    | `/api/v1/priority-rules`     | List priority rules with search, filtering, and pagination |
| `GET`    | `/api/v1/priority-rules/:id` | Retrieve one priority rule                                 |
| `PATCH`  | `/api/v1/priority-rules/:id` | Update a priority rule (administrator only)                |
| `DELETE` | `/api/v1/priority-rules/:id` | Delete a priority rule (administrator only)                |

## Create Priority Rule

`POST /api/v1/priority-rules`

### Request body

| Field         | Type     | Rules                      |
| ------------- | -------- | -------------------------- |
| `title`       | `string` | Required, non-empty        |
| `description` | `string` | Required, non-empty        |
| `targetDays`  | `number` | Required, positive integer |

```json
{
  "title": "Standard priority",
  "description": "Complete within the standard service window",
  "targetDays": 10
}
```

### Success: `201`

```json
{
  "status": "success",
  "message": "Priority rule created successfully",
  "data": {
    "priorityRule": {
      "id": "673f443b2fcf79db12a34900",
      "title": "Standard priority",
      "description": "Complete within the standard service window",
      "targetDays": 10,
      "createdAt": "2026-11-26T10:00:00.000Z",
      "updatedAt": "2026-11-26T10:00:00.000Z"
    }
  }
}
```

Invalid or missing fields, or undocumented fields, return `400 Validation failed`.

## Get All Priority Rules

`GET /api/v1/priority-rules`

Returns priority rules newest first by default.

### Query parameters

| Parameter    | Type     | Default     | Description                                              |
| ------------ | -------- | ----------- | -------------------------------------------------------- |
| `search`     | `string` | _(none)_    | Case-insensitive search across `title` and `description` |
| `targetDays` | `number` | _(none)_    | Filter by exact target-day count                         |
| `page`       | `number` | `1`         | Page number (integer >= 1)                               |
| `limit`      | `number` | `10`        | Records per page (integer 1 to 100)                      |
| `sortBy`     | `string` | `createdAt` | One of `createdAt`, `title`, or `targetDays`             |
| `sortOrder`  | `string` | `desc`      | `asc` or `desc`                                          |

### Success: `200`

```json
{
  "status": "success",
  "message": "Priority rules retrieved successfully",
  "data": {
    "priorityRules": [],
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

## Get Priority Rule Details

`GET /api/v1/priority-rules/:id`

Returns one priority rule by its 24-character hexadecimal ID.

### Errors

- **400 Validation failed**: `:id` is not a valid ObjectId.
- **404**: `Priority rule not found`.

## Update Priority Rule

`PATCH /api/v1/priority-rules/:id`

Send at least one of `title`, `description` or `targetDays`, with the same rules as create. All can be changed while jobs use the rule, as jobs only show its urgency.

```json
{ "targetDays": 7 }
```

### Success: `200`

`data.priorityRule` is the updated rule. The message is `Priority rule updated successfully`.

### Errors

- **400 Validation failed**: invalid `:id`, no fields, or invalid or unknown fields.
- **404**: `Priority rule not found`.

## Delete Priority Rule

`DELETE /api/v1/priority-rules/:id`

Permanently deletes a priority rule that no job uses. No request body.

### Success: `200`

```json
{
  "status": "success",
  "message": "Priority rule deleted successfully",
  "data": null
}
```

### Errors

- **400 Validation failed**: `:id` is not a valid ObjectId.
- **400**: `The priority rule "<title>" cannot be deleted because <n> job(s) use it. Give those jobs another priority first`, with `data: { jobs }`.
- **404**: `Priority rule not found`.

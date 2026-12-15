# Variation Rule API Integration Guide

Frontend contract for the Variation Rule APIs. Paths are relative to the backend origin (e.g. `http://localhost:5000`).

Base path: `/api/v1/variation-rules`

TypeScript definitions are in [`src/response-types/variationRuleResponseType.ts`](../../src/response-types/variationRuleResponseType.ts). Copy that file into your frontend project.

## General Rules

- **Response envelope**: `{ "status": "success" | "fail" | "error", "message": string, "data": object | null }`.
- **Content-Type**: `application/json`.
- **Authentication**: all endpoints require the `accessToken` cookie. `401` if missing or expired, or if the account is inactive (see the Auth API).
- **Permissions**: signed-in users can read variation rules; only administrators can create, update or delete them.
- **Origin check and rate limit**: same as the Auth API.
- **Audit log**: successful creates, updates and deletes are recorded on the server. Reads and failed requests are not. This changes no request or response.
- **Display behavior**: all rules (active and inactive) are returned by default, newest first.

## Endpoints

| Method   | Endpoint                             | Description                                                 |
| -------- | ------------------------------------ | ----------------------------------------------------------- |
| `POST`   | `/api/v1/variation-rules`            | Create a variation rule (administrator only)                |
| `GET`    | `/api/v1/variation-rules`            | List variation rules with search, filtering, and pagination |
| `PATCH`  | `/api/v1/variation-rules/:id`        | Update a variation rule (administrator only)                |
| `PATCH`  | `/api/v1/variation-rules/:id/status` | Change a variation rule's status (administrator only)       |
| `DELETE` | `/api/v1/variation-rules/:id`        | Delete a variation rule (administrator only)                |

## Delete Variation Rule

`DELETE /api/v1/variation-rules/:id`

Permanently deletes a variation rule. No request body.

### Success: `200`

`data` is `null`. The message is `Variation rule deleted successfully`.

### Errors

- **400 Validation failed**: `Invalid variation rule ID format`.
- **404**: `Variation rule not found`.

## Create Variation Rule

`POST /api/v1/variation-rules`

### Request body

| Field         | Type                     | Rules                          |
| ------------- | ------------------------ | ------------------------------ |
| `title`       | `string`                 | Required, non-empty            |
| `description` | `string`                 | Required, non-empty            |
| `status`      | `"active" \| "inactive"` | Optional, defaults to `active` |

```json
{
  "title": "Check access before work",
  "description": "Confirm that access arrangements are agreed before adding this variation.",
  "status": "active"
}
```

### Success: `201`

```json
{
  "status": "success",
  "message": "Variation rule created successfully",
  "data": {
    "variationRule": {
      "id": "673f443b2fcf79db12a34910",
      "title": "Check access before work",
      "description": "Confirm that access arrangements are agreed before adding this variation.",
      "status": "active",
      "createdAt": "2026-11-26T10:00:00.000Z",
      "updatedAt": "2026-11-26T10:00:00.000Z"
    }
  }
}
```

Invalid or missing fields, or undocumented fields, return `400 Validation failed`.

## Update Variation Rule

`PATCH /api/v1/variation-rules/:id`

Send at least one field. The fields follow the same rules as Create Variation Rule, but are optional.

### Request body

```json
{
  "status": "inactive"
}
```

### Success: `200`

Returns the updated variation rule using the same response shape as Create Variation Rule, with the message `Variation rule updated successfully`.

### Errors

- **400 Validation failed**: invalid ID, empty body, invalid fields, or undocumented fields.
- **404**: `Variation rule not found`.

## Update Variation Rule Status

`PATCH /api/v1/variation-rules/:id/status`

Sets a rule to active or inactive. Send the status you want; sending the current status is allowed.

### Request body

| Field    | Type                     | Rules    |
| -------- | ------------------------ | -------- |
| `status` | `"active" \| "inactive"` | Required |

```json
{
  "status": "inactive"
}
```

### Success: `200`

Returns the updated variation rule using the same response shape as Create Variation Rule, with the message `Variation rule status updated successfully`.

### Errors

- **400 Validation failed**: invalid ID, missing or invalid `status`, or undocumented fields.
- **404**: `Variation rule not found`.

## Get All Variation Rules

`GET /api/v1/variation-rules`

Returns all variation rules, active and inactive, newest first (`createdAt` descending) by default. Send `status` to get only one of the two.

### Query parameters

| Parameter   | Type                     | Default     | Description                                              |
| ----------- | ------------------------ | ----------- | -------------------------------------------------------- |
| `search`    | `string`                 | _(none)_    | Case-insensitive search across `title` and `description` |
| `status`    | `"active" \| "inactive"` | _(none)_    | Filter by status; omit it to get all rules               |
| `page`      | `number`                 | `1`         | Page number (integer >= 1)                               |
| `limit`     | `number`                 | `10`        | Records per page (integer 1 to 100)                      |
| `sortBy`    | `string`                 | `createdAt` | One of `createdAt` or `title`                            |
| `sortOrder` | `string`                 | `desc`      | `asc` or `desc`                                          |

### Success: `200`

```json
{
  "status": "success",
  "message": "Variation rules retrieved successfully",
  "data": {
    "variationRules": [],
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

# SOR Line API Integration Guide

Frontend contract for the SOR Line APIs. Paths are relative to the backend origin (e.g. `http://localhost:5000`).

Base path: `/api/v1/sor-lines`

TypeScript definitions are in [`src/response-types/sorLineResponseType.ts`](../../src/response-types/sorLineResponseType.ts). Copy that file into your frontend project.

---

## 1. General Rules

- **Response envelope**: `{ "status": "success" | "fail" | "error", "message": string, "data": object | null }`.
- **Strict validation**: undocumented body fields or query parameters return `400 Validation failed` (with `data.errors[{ field, message }]`).
- **Content-Type**: `application/json`.
- **Authentication**: requires the `accessToken` cookie (call with credentials included). `401` if missing or expired, or if the account is inactive (see the Auth API).
- **Roles**: every SOR line endpoint is restricted to `administrator` (`403` otherwise).
- **Origin check and rate limit**: same as the Auth API.
- **Looked-up records**: every SOR line returned carries `companyDetails` and no `companyId`. Read the company id from `companyDetails.id`. Request bodies and query parameters still use `companyId`.
- **Audit log**: successful creates, updates and deletes are recorded on the server. Reads and failed requests are not. This changes no request or response.
- **Money**: you send `rate` in pounds (e.g. `5.99`); responses return `rateInPence` in whole pence (e.g. `599`).

---

## 2. Endpoints Overview

| Method   | Endpoint                | Description                                                             |
| -------- | ----------------------- | ----------------------------------------------------------------------- |
| `POST`   | `/api/v1/sor-lines`     | Create a SOR line (administrator only)                                  |
| `GET`    | `/api/v1/sor-lines`     | List SOR lines with search, filters and pagination (administrator only) |
| `PATCH`  | `/api/v1/sor-lines/:id` | Update a SOR line (administrator only)                                  |
| `DELETE` | `/api/v1/sor-lines/:id` | Delete a SOR line (administrator only)                                  |

---

## 3. Create SOR Line

`POST /api/v1/sor-lines`

### Request body

| Field         | Type                                                                    | Rules                                                                                                          |
| ------------- | ----------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| `code`        | `string`                                                                | **Required**, non-empty. Not checked for duplicates                                                            |
| `description` | `string`                                                                | **Required**, non-empty                                                                                        |
| `unit`        | `"M2" \| "M" \| "M3" \| "EACH" \| "PAIR" \| "ITEM" \| "HOUR" \| "WEEK"` | **Required**                                                                                                   |
| `rate`        | `number`                                                                | **Required**, in pounds, greater than 0, at most 2 decimal places, at most `21474836.47`. A string is rejected |
| `status`      | `"active" \| "inactive"`                                                | _Optional_, defaults to `active`                                                                               |
| `companyId`   | `string`                                                                | **Required**, 24-char hex ID of the company. `404 Company not found` if it does not exist                      |

```json
{
  "code": "R100",
  "description": "Strip and re-tile roof",
  "unit": "M2",
  "rate": 5.99,
  "status": "active",
  "companyId": "673f443b2fcf79db12a34567"
}
```

### Success: `201`

```json
{
  "status": "success",
  "message": "SOR line created successfully",
  "data": {
    "sorLine": {
      "id": "673f443b2fcf79db12a34600",
      "code": "R100",
      "description": "Strip and re-tile roof",
      "unit": "M2",
      "rateInPence": 599,
      "status": "active",
      "createdAt": "2026-11-25T10:00:00.000Z",
      "updatedAt": "2026-11-25T10:00:00.000Z",
      "companyDetails": {
        "id": "673f443b2fcf79db12a34567",
        "registeredBusinessName": "Houston Group Roofing",
        "companyNumber": "12345678",
        "vatNumber": "GB 123 4567 89",
        "email": "info@houstongroup.co.uk",
        "phone": "+44 113 123 4567",
        "fullAddress": "Unit 4 Valley Road, Leeds, LS1 4DY",
        "status": "active",
        "createdAt": "2026-11-21T15:30:00.000Z",
        "updatedAt": "2026-11-21T15:30:00.000Z"
      }
    }
  }
}
```

### Errors

- `400 Validation failed`: missing or invalid field.
- `404 Company not found`.

---

## 4. Get All SOR Lines

`GET /api/v1/sor-lines`

### Query parameters

| Parameter   | Default     | Description                                                           |
| ----------- | ----------- | --------------------------------------------------------------------- |
| `page`      | `1`         | Page number (integer >= 1)                                            |
| `limit`     | `10`        | Records per page (1 to 100)                                           |
| `search`    | _(none)_    | Case-insensitive search across `code` and `description`               |
| `status`    | _(none)_    | `active` or `inactive`                                                |
| `unit`      | _(none)_    | One of the unit values                                                |
| `companyId` | _(none)_    | Filter by company (24-char hex ID)                                    |
| `sortBy`    | `createdAt` | `createdAt`, `code`, `description`, `unit`, `rateInPence` or `status` |
| `sortOrder` | `desc`      | `asc` or `desc` (newest first by default)                             |

### Success: `200`

Each SOR line has the same shape as in the create response, including `companyDetails`.

```json
{
  "status": "success",
  "message": "SOR lines retrieved successfully",
  "data": {
    "sorLines": [],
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

---

## 5. Update SOR Line

`PATCH /api/v1/sor-lines/:id`

### Request body

Send at least one field. Unknown fields are rejected.

| Field         | Type                                                                    | Rules                                                                                                    |
| ------------- | ----------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| `code`        | `string`                                                                | Non-empty. Not checked for duplicates                                                                    |
| `description` | `string`                                                                | Non-empty                                                                                                |
| `unit`        | `"M2" \| "M" \| "M3" \| "EACH" \| "PAIR" \| "ITEM" \| "HOUR" \| "WEEK"` | One of the unit values                                                                                   |
| `rate`        | `number`                                                                | In pounds, same rules as create. Stored and returned as `rateInPence`. Sending `rateInPence` is rejected |
| `status`      | `"active" \| "inactive"`                                                |                                                                                                          |
| `companyId`   | `string`                                                                | Existing company                                                                                         |

```json
{
  "rate": 30.03,
  "status": "inactive"
}
```

### Success: `200`

`data.sorLine` has the same shape as in the create response, including `companyDetails`. The message is `SOR line updated successfully`.

### Errors

- **400 Validation failed**: invalid `:id`, no fields, invalid or unknown fields.
- **404**: `SOR line not found` or `Company not found`.

---

## 6. Delete SOR Line

`DELETE /api/v1/sor-lines/:id`

Permanently deletes a SOR line. This cannot be undone. No request body.

### Success: `200`

```json
{
  "status": "success",
  "message": "SOR line deleted successfully",
  "data": null
}
```

### Errors

- **400 Validation failed**: `Invalid SOR line ID format`.
- **404**: `SorLine not found`.

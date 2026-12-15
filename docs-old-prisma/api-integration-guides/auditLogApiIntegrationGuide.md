# Audit Log API Integration Guide

Frontend contract for the Audit Log APIs. Paths are relative to the backend origin (e.g. `http://localhost:5000`).

Base path: `/api/v1/audit-logs`

TypeScript definitions are in [`src/response-types/auditLogResponseType.ts`](../../src/response-types/auditLogResponseType.ts). Copy that file into your frontend project.

---

## 1. General Rules

- **Response envelope**: `{ "status": "success" | "fail" | "error", "message": string, "data": object | null }`.
- **Strict validation**: undocumented query fields return `400 Validation failed` (with `data.errors[{ field, message }]`).
- **Content-Type**: `application/json`.
- **Authentication**: requires the `accessToken` cookie (call with credentials included). `401` if missing or expired, or if the account is inactive.
- **Roles**: every audit log endpoint is restricted to `administrator` (`403` otherwise).
- **Looked-up records**: a response that carries `actorUserDetails` does not send `actorUserId`. Read the actor's id from `actorUserDetails.id`. `actorUserDetails` is `null` for system actions (e.g. automatic sign-out of an inactive account).
- **Append-only**: audit logs are never edited or deleted. There is no create, update or delete endpoint.

---

## 2. Endpoints Overview

| Method | Endpoint                    | Description                                         |
| ------ | --------------------------- | --------------------------------------------------- |
| `GET`  | `/api/v1/audit-logs`        | List audit logs with search, filters and pagination |
| `GET`  | `/api/v1/audit-logs/export` | Download all audit logs as a CSV file               |

---

## 3. Get All Audit Logs

`GET /api/v1/audit-logs`

Returns a paginated list of audit logs. Each entry carries `actorUserDetails` (the user who triggered the action), or `null` for system actions.

`actorUserDetails` is currently the **whole stored user** without its secret hashes: `id`, `fullName`, `email`, `employeeId`, `accountStatus`, `role`, `companyId`, `hourlyRateInPence`, `hourlyRateHistory`, `isInspector`, `createdAt` and `updatedAt`. A field the user's record does not store is left out. The example below shows only some of them.

### Query parameters

| Parameter     | Type              | Default       | Description                                                                                   |
| ------------- | ----------------- | ------------- | --------------------------------------------------------------------------------------------- |
| `search`      | `string`          | _(none)_      | Case-insensitive search across `action` and `description`. Special characters are escaped.    |
| `area`        | `AuditLogArea`    | _(none)_      | Filter by area (e.g. `users`, `companies`). See the `AuditLogArea` type for all valid values. |
| `actorUserId` | `string`          | _(none)_      | Filter by actor (24-char hex user ID). Returns only logs created by that user.                |
| `page`        | `number`          | `1`           | Page number (integer >= 1)                                                                    |
| `limit`       | `number`          | `10`          | Records per page (integer >= 1)                                                               |
| `sortBy`      | `string`          | `"createdAt"` | Field to sort by                                                                              |
| `sortOrder`   | `"asc" \| "desc"` | `"desc"`      | Sort direction                                                                                |

### Success: `200`

```json
{
  "status": "success",
  "message": "Audit logs retrieved successfully",
  "data": {
    "auditLogs": [
      {
        "id": "673f443b2fcf79db12a34600",
        "actorUserDetails": {
          "id": "673f443b2fcf79db12a34500",
          "fullName": "System Administrator",
          "email": "admin@example.com",
          "role": "administrator"
        },
        "area": "companies",
        "action": "Company created",
        "description": "The company Houston Group Roofing Ltd was created",
        "createdAt": "2026-11-23T10:00:00.000Z"
      },
      {
        "id": "673f443b2fcf79db12a34601",
        "actorUserDetails": null,
        "area": "auth",
        "action": "Signed out",
        "description": "Jane Planner (jane.planner@example.com) was signed out because the account is inactive",
        "createdAt": "2026-11-22T08:00:00.000Z"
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

### Errors

- **400 Validation failed**: invalid `actorUserId` format, unknown `area` value, or unknown query fields.

---

## 4. Export All Audit Logs

`GET /api/v1/audit-logs/export`

Downloads every audit log as `audit-logs.csv`. The response is streamed in batches, so the browser can download large exports without first loading every log into memory. This endpoint has no filters or pagination.

The CSV columns are: when (the UTC `createdAt` time), actor, area, action and description. System actions show `System` as the actor. Values starting with spreadsheet formula characters are escaped for spreadsheet safety.

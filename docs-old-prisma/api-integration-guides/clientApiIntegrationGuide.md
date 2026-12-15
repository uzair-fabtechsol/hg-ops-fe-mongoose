# Client API Integration Guide

Frontend contract for the Client APIs. Paths are relative to the backend origin (e.g. `http://localhost:5000`).

Base path: `/api/v1/clients`

TypeScript definitions are in [`src/response-types/clientResponseType.ts`](../../src/response-types/clientResponseType.ts). Copy that file into your frontend project.

---

## 1. General Rules

- **Response envelope**: `{ "status": "success" | "fail" | "error", "message": string, "data": object | null }`.
- **Strict validation**: undocumented body fields return `400 Validation failed` (with `data.errors[{ field, message }]`).
- **Content-Type**: `application/json`.
- **Authentication**: requires the `accessToken` cookie (call with credentials included). `401` if missing or expired, or if the account is inactive (see the Auth API).
- **Roles**: `roofingPlanner` can list and read clients; every other client endpoint is restricted to `administrator` (`403` otherwise).
- **Origin check and rate limit**: same as the Auth API.
- **Companies**: a client can belong to several companies. Requests send `companyIds`; responses carry `companyDetails`, a list of company records, and no `companyIds`.
- **Audit log**: successful creates, updates, status changes and deletes are recorded on the server. Failed requests are not. This changes no request or response.

---

## 2. Endpoints Overview

| Method   | Endpoint                     | Description                                                                          |
| -------- | ---------------------------- | ------------------------------------------------------------------------------------ |
| `POST`   | `/api/v1/clients`            | Create a client (administrator only)                                                 |
| `GET`    | `/api/v1/clients`            | List clients with search, filters and pagination (administrator and roofing planner) |
| `PATCH`  | `/api/v1/clients/:id/status` | Activate or deactivate a client (administrator only)                                 |
| `PATCH`  | `/api/v1/clients/:id`        | Update a client's details and companies (administrator only)                         |
| `DELETE` | `/api/v1/clients/:id`        | Delete a client (administrator only)                                                 |
| `GET`    | `/api/v1/clients/:id`        | Get one client by ID (administrator and roofing planner)                             |

---

## 3. Create Client

`POST /api/v1/clients`

### Request body

| Field                      | Type                         | Rules                                                                                      |
| -------------------------- | ---------------------------- | ------------------------------------------------------------------------------------------ |
| `fullName`                 | `string`                     | **Required**, non-empty                                                                    |
| `clientType`               | `"individual" \| "business"` | **Required**                                                                               |
| `registeredBusinessName`   | `string`                     | **Required** when `clientType` is `business`, not allowed for `individual`                 |
| `companyNumber`            | `string`                     | _Optional_, only for `business`                                                            |
| `vatNumber`                | `string`                     | _Optional_, only for `business`                                                            |
| `email`                    | `string`                     | **Required**, valid email (stored lowercase)                                               |
| `phone`                    | `string`                     | **Required**, non-empty                                                                    |
| `fullAddress`              | `string`                     | **Required**, non-empty                                                                    |
| `source`                   | `object`                     | **Required**                                                                               |
| `source.type`              | `"private" \| "platform"`    | **Required**                                                                               |
| `source.platformName`      | `string`                     | **Required** when `type` is `platform`, not allowed for `private`                          |
| `source.platformReference` | `string`                     | **Required** when `type` is `platform`, not allowed for `private`                          |
| `source.description`       | `string`                     | _Optional_ for both types                                                                  |
| `status`                   | `"active" \| "inactive"`     | _Optional_, defaults to `active`                                                           |
| `notes`                    | `string`                     | _Optional_                                                                                 |
| `companyIds`               | `string[]`                   | **Required**, at least one 24-char hex company ID, no duplicates. Every company must exist |

Leave an optional field out instead of sending an empty string.

```json
{
  "fullName": "Jane Smith",
  "clientType": "business",
  "registeredBusinessName": "Smith Property Ltd",
  "companyNumber": "12345678",
  "vatNumber": "GB 123 4567 89",
  "email": "jane@smithproperty.example",
  "phone": "+44 113 123 4567",
  "fullAddress": "Unit 4 Valley Road, Leeds, LS1 4DY",
  "source": {
    "type": "platform",
    "platformName": "Connect",
    "platformReference": "LBS-48213"
  },
  "companyIds": ["673f443b2fcf79db12a34560"]
}
```

### Success: `201`

```json
{
  "status": "success",
  "message": "Client created successfully",
  "data": {
    "client": {
      "id": "673f443b2fcf79db12a34567",
      "fullName": "Jane Smith",
      "clientType": "business",
      "registeredBusinessName": "Smith Property Ltd",
      "companyNumber": "12345678",
      "vatNumber": "GB 123 4567 89",
      "email": "jane@smithproperty.example",
      "phone": "+44 113 123 4567",
      "fullAddress": "Unit 4 Valley Road, Leeds, LS1 4DY",
      "source": {
        "type": "platform",
        "platformName": "Connect",
        "platformReference": "LBS-48213",
        "description": null
      },
      "status": "active",
      "notes": null,
      "createdAt": "2026-12-07T10:00:00.000Z",
      "updatedAt": "2026-12-07T10:00:00.000Z",
      "companyDetails": [
        {
          "id": "673f443b2fcf79db12a34560",
          "registeredBusinessName": "Houston Group Roofing Ltd",
          "companyNumber": "87654321",
          "vatNumber": null,
          "email": "info@houstongroup.example",
          "phone": null,
          "fullAddress": "Unit 4 Valley Road, Leeds, LS1 4DY",
          "status": "active",
          "createdAt": "2026-11-21T15:30:00.000Z",
          "updatedAt": "2026-11-21T15:30:00.000Z"
        }
      ]
    }
  }
}
```

The order of `companyDetails` is not guaranteed. Fields that were not sent are `null`.

### Errors

- **400 Validation failed**: missing or invalid fields, unknown fields, no company, a duplicate company or a badly formed company ID.
- **400**: `<fullName> is a business client, so a registered business name is required. Add it and try again`.
- **400**: `<fullName> is an individual client, so business details are not allowed. Remove the registered business name, company number and VAT number`.
- **400**: `<fullName> came from a platform, so both the platform name and the platform reference are required. Add them and try again`.
- **400**: `<fullName> is a private client, so a platform name and reference are not allowed. Remove them or set the source type to platform`.
- **401 / 403**: not signed in / not an administrator.
- **404**: companies that do not exist. Nothing is saved.
  ```json
  {
    "status": "fail",
    "message": "One or more of the selected companies were not found. Refresh the company list and select them again",
    "data": { "companyIds": ["673f443b2fcf79db12a34599"] }
  }
  ```

---

## 4. Get All Clients

`GET /api/v1/clients`

Returns a paginated list of clients. Each client carries `companyDetails`, the list of its companies (full company records, the same shape as in Create Client).

### Query parameters

| Parameter    | Type                         | Default       | Description                                                                                                                         |
| ------------ | ---------------------------- | ------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `search`     | `string`                     | _(none)_      | Case-insensitive search across `fullName`, `email`, `registeredBusinessName` and `companyNumber` (the client's own business fields) |
| `clientType` | `"individual" \| "business"` | _(none)_      | Filter by client type                                                                                                               |
| `sourceType` | `"private" \| "platform"`    | _(none)_      | Filter by `source.type`                                                                                                             |
| `status`     | `"active" \| "inactive"`     | _(none)_      | Filter by client status. Without it, both are returned                                                                              |
| `companyId`  | `string`                     | _(none)_      | Clients linked to this company. `companyDetails` still lists all of each client's companies                                         |
| `page`       | `number`                     | `1`           | Page number (integer >= 1)                                                                                                          |
| `limit`      | `number`                     | `10`          | Records per page (integer 1 to 100)                                                                                                 |
| `sortBy`     | `string`                     | `"createdAt"` | One of `createdAt`, `fullName`, `email`, `registeredBusinessName`                                                                   |
| `sortOrder`  | `"asc" \| "desc"`            | `"desc"`      | Sort direction                                                                                                                      |

### Success: `200`

```json
{
  "status": "success",
  "message": "Clients retrieved successfully",
  "data": {
    "clients": [
      {
        "id": "673f443b2fcf79db12a34567",
        "fullName": "Jane Smith",
        "...": "same fields as Create Client",
        "companyDetails": [
          {
            "id": "673f443b2fcf79db12a34560",
            "...": "company fields"
          }
        ]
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

The order of `companyDetails` is not guaranteed.

### Errors

- **400 Validation failed**: an unknown query parameter or an invalid value.
- **401 / 403**: not signed in / not an administrator or roofing planner.

---

## 5. Activate or Deactivate Client

`PATCH /api/v1/clients/:id/status`

`:id` is the 24-char hex client ID. To toggle in the UI, send the opposite of the client's current `status`. Sending the current status succeeds and keeps it.

### Request body

| Field    | Type                     | Rules        |
| -------- | ------------------------ | ------------ |
| `status` | `"active" \| "inactive"` | **Required** |

```json
{ "status": "inactive" }
```

### Success: `200`

```json
{
  "status": "success",
  "message": "Client status updated successfully",
  "data": {
    "client": {
      "id": "673f443b2fcf79db12a34567",
      "status": "inactive",
      "...": "same fields as Create Client, including companyDetails"
    }
  }
}
```

### Errors

- **400 Validation failed**: a badly formed client ID, a missing or invalid `status`, or unknown fields.
- **401 / 403**: not signed in / not an administrator.
- **404**: `The selected client was not found. Refresh the client list and select it again`.

---

## 6. Update Client

`PATCH /api/v1/clients/:id`

`:id` is the 24-char hex client ID. Send only what changes, at least one field. A field left out keeps its value.

### Request body

| Field                    | Type                         | Rules                                                                                                       |
| ------------------------ | ---------------------------- | ----------------------------------------------------------------------------------------------------------- |
| `fullName`               | `string`                     | Non-empty                                                                                                   |
| `clientType`             | `"individual" \| "business"` | See "Changing the client type"                                                                              |
| `registeredBusinessName` | `string`                     | Only for a business. **Required** when changing to `business`                                               |
| `companyNumber`          | `string \| null`             | Only for a business. `null` clears it                                                                       |
| `vatNumber`              | `string \| null`             | Only for a business. `null` clears it                                                                       |
| `email`                  | `string`                     | Valid email (stored lowercase)                                                                              |
| `phone`                  | `string`                     | Non-empty                                                                                                   |
| `fullAddress`            | `string`                     | Non-empty                                                                                                   |
| `source`                 | `object`                     | Replaces the whole source, with the same rules as Create Client. A `description` left out is cleared        |
| `companyIds`             | `string[]`                   | Replaces the whole list: at least one 24-char hex company ID, no duplicates. Every added company must exist |
| `status`                 | `"active" \| "inactive"`     | Same effect as the status endpoint                                                                          |
| `notes`                  | `string \| null`             | Non-empty. `null` clears the notes                                                                          |

### Changing the client type

- **`business` to `individual`**: send `clientType` only. The stored business name, company number and VAT number are cleared. Sending any of them with a value returns `400`.
- **`individual` to `business`**: send `registeredBusinessName` too. `companyNumber` and `vatNumber` are optional.

### Removing a company

Send `companyIds` without the company to remove it from the client. A company with jobs or contracts of this client cannot be removed: `400 A company cannot be removed from <name> because it has <n> job(s) and <n> contract(s) with them. Keep the company on the client`, with `data: { jobs, contracts }`.

```json
{
  "clientType": "business",
  "registeredBusinessName": "Smith Property Ltd",
  "source": { "type": "private" },
  "companyIds": ["673f443b2fcf79db12a34560"]
}
```

### Success: `200`

```json
{
  "status": "success",
  "message": "Client updated successfully",
  "data": {
    "client": {
      "id": "673f443b2fcf79db12a34567",
      "...": "same fields as Create Client, including companyDetails"
    }
  }
}
```

### Errors

Nothing is saved when an error is returned for the checks below.

- **400 Validation failed**: a badly formed client ID, an empty body, an invalid or unknown field, no company, a duplicate company or a badly formed company ID.
- **400**: the four client type and source messages listed under Create Client.
- **401 / 403**: not signed in / not an administrator.
- **404**: `The selected client was not found. Refresh the client list and select it again`.
- **404**: added companies that do not exist, with `data.companyIds` (same message as Create Client).

---

## 7. Delete Client

`DELETE /api/v1/clients/:id`

`:id` is the 24-char hex client ID. There is no request body. The client and its links to companies are removed permanently; the companies themselves are not changed.

### Success: `200`

```json
{
  "status": "success",
  "message": "Client deleted successfully",
  "data": null
}
```

### Errors

- **400 Validation failed**: a badly formed client ID.
- **400**: `<name> cannot be deleted because they have <n> job(s) and <n> contract(s). Make the client inactive instead`, with `data: { jobs, contracts }`.
- **401 / 403**: not signed in / not an administrator.
- **404**: `The selected client was not found. Refresh the client list and select it again`.

---

## 8. Get Client Details

`GET /api/v1/clients/:id`

`:id` is the 24-char hex client ID. Returns the client with `companyDetails`.

### Success: `200`

```json
{
  "status": "success",
  "message": "Client retrieved successfully",
  "data": {
    "client": {
      "id": "673f443b2fcf79db12a34567",
      "...": "same fields as Create Client, including companyDetails"
    }
  }
}
```

### Errors

- **400 Validation failed**: a badly formed client ID.
- **401 / 403**: not signed in / not an administrator or roofing planner.
- **404**: `The selected client was not found. Refresh the client list and select it again`.

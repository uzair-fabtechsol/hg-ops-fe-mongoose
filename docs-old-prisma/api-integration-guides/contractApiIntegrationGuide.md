# Contract API Integration Guide

Frontend contract for the Contract APIs. Paths are relative to the backend origin (e.g. `http://localhost:5000`).

Base path: `/api/v1/contracts`

TypeScript definitions are in [`src/response-types/contractResponseType.ts`](../../src/response-types/contractResponseType.ts). Copy that file into your frontend project.

---

## 1. General Rules

- **Response envelope**: `{ "status": "success" | "fail" | "error", "message": string, "data": object | null }`.
- **Strict validation**: undocumented body fields return `400 Validation failed` (with `data.errors[{ field, message }]`).
- **Content-Type**: `application/json`.
- **Authentication**: requires the `accessToken` cookie (call with credentials included). `401` if missing or expired, or if the account is inactive (see the Auth API).
- **Roles**: listing and reading contracts is allowed for `administrator` and `roofingPlanner`; every other contract endpoint is restricted to `administrator` (`403` otherwise).
- **Origin check and rate limit**: same as the Auth API.
- **Looked-up records**: a contract carries `clientDetails`, `companyDetails` and `contractSorLineDetails`, and no `clientId` or `companyId`. Read them from `clientDetails.id` and `companyDetails.id`. Each contract SOR line also carries `sorLineDetails`, and no `sorLineId`. Request bodies still use the ids.
- **Audit log**: a successful create, update or delete is recorded on the server. Failed requests are not. This changes no request or response.
- **Money**: contract SOR lines return `rateInPence` in whole pence (e.g. `599`).
- **Contract SOR lines**: they are copies of the SOR lines taken when they are added to the contract. A later change of a SOR line does not change a contract.

---

## 2. Endpoints Overview

| Method   | Endpoint                | Description                                                                            |
| -------- | ----------------------- | -------------------------------------------------------------------------------------- |
| `GET`    | `/api/v1/contracts`     | List contracts with search, filters and pagination (administrator and roofing planner) |
| `GET`    | `/api/v1/contracts/:id` | Get one contract by ID (administrator and roofing planner)                             |
| `POST`   | `/api/v1/contracts`     | Create a contract (administrator only)                                                 |
| `PATCH`  | `/api/v1/contracts/:id` | Update a contract (administrator only)                                                 |
| `DELETE` | `/api/v1/contracts/:id` | Delete a contract (administrator only)                                                 |

---

## 3. Create Contract

`POST /api/v1/contracts`

### Request body

| Field         | Type                     | Rules                                                                                                  |
| ------------- | ------------------------ | ------------------------------------------------------------------------------------------------------ |
| `reference`   | `string`                 | **Required**, non-empty, unique among all contracts                                                    |
| `description` | `string`                 | **Required**, non-empty                                                                                |
| `clientId`    | `string`                 | **Required**, 24-char hex ID of a client that is linked to the company                                 |
| `companyId`   | `string`                 | **Required**, 24-char hex ID of the company                                                            |
| `startDate`   | `string`                 | **Required**, `YYYY-MM-DD`                                                                             |
| `endDate`     | `string`                 | **Required**, `YYYY-MM-DD`, not before `startDate`                                                     |
| `status`      | `"active" \| "inactive"` | _Optional_, defaults to `active`                                                                       |
| `sorLineIds`  | `string[]`               | **Required**, at least one, no duplicates, 24-char hex IDs of SOR lines that belong to the `companyId` |

```json
{
  "reference": "CON-2026-001",
  "description": "Roof repairs for 2026",
  "clientId": "673f443b2fcf79db12a34567",
  "companyId": "673f443b2fcf79db12a34568",
  "startDate": "2026-01-01",
  "endDate": "2026-12-31",
  "status": "active",
  "sorLineIds": ["673f443b2fcf79db12a34600", "673f443b2fcf79db12a34601"]
}
```

### Success: `201`

```json
{
  "status": "success",
  "message": "Contract created successfully",
  "data": {
    "contract": {
      "id": "673f443b2fcf79db12a34700",
      "reference": "CON-2026-001",
      "description": "Roof repairs for 2026",
      "startDate": "2026-01-01T00:00:00.000Z",
      "endDate": "2026-12-31T00:00:00.000Z",
      "status": "active",
      "createdAt": "2026-11-25T10:00:00.000Z",
      "updatedAt": "2026-11-25T10:00:00.000Z",
      "clientDetails": {
        "id": "673f443b2fcf79db12a34567",
        "...": "same fields as Create Client"
      },
      "companyDetails": {
        "id": "673f443b2fcf79db12a34568",
        "...": "same fields as Create Company"
      },
      "contractSorLineDetails": [
        {
          "id": "673f443b2fcf79db12a34710",
          "contractId": "673f443b2fcf79db12a34700",
          "code": "R100",
          "description": "Strip and re-tile roof",
          "unit": "M2",
          "rateInPence": 599,
          "createdAt": "2026-11-25T10:00:00.000Z",
          "updatedAt": "2026-11-25T10:00:00.000Z",
          "sorLineDetails": {
            "id": "673f443b2fcf79db12a34600",
            "...": "the SOR line as it is today"
          }
        }
      ]
    }
  }
}
```

### Errors

Nothing is saved when an error is returned.

- **400 Validation failed**: a missing, invalid or unknown field, a badly formed ID, a date that is not `YYYY-MM-DD`, `endDate` before `startDate`, no SOR line or a duplicate SOR line ID.
- **400**: the client is not linked to the company:
  ```json
  {
    "status": "fail",
    "message": "Jane Smith is not linked to Houston Group Roofing Ltd, so a contract cannot be created. Add the company to the client and try again",
    "data": null
  }
  ```
- **400**: the reference is used: `A contract with the reference CON-2026-001 already exists. Use a different reference`.
- **400**: a SOR line belongs to another company, with `data.sorLineIds`:
  ```json
  {
    "status": "fail",
    "message": "The SOR lines R100 do not belong to Houston Group Roofing Ltd. Select only SOR lines of that company",
    "data": { "sorLineIds": ["673f443b2fcf79db12a34600"] }
  }
  ```
- **401 / 403**: not signed in / not an administrator.
- **404**: `The selected company was not found. Refresh the company list and select it again`.
- **404**: `The selected client was not found. Refresh the client list and select it again`.
- **404**: SOR lines that do not exist, with `data.sorLineIds`: `One or more of the selected SOR lines were not found. Refresh the SOR line list and select them again`.

---

## 4. Get All Contracts

`GET /api/v1/contracts`

### Query parameters

| Parameter   | Default     | Description                                                  |
| ----------- | ----------- | ------------------------------------------------------------ |
| `page`      | `1`         | Page number (integer >= 1)                                   |
| `limit`     | `10`        | Records per page (1 to 100)                                  |
| `search`    | _(none)_    | Case-insensitive search across `reference` and `description` |
| `status`    | _(none)_    | `active` or `inactive`                                       |
| `clientId`  | _(none)_    | Filter by client (24-char hex ID)                            |
| `companyId` | _(none)_    | Filter by company (24-char hex ID)                           |
| `sortBy`    | `createdAt` | `createdAt`, `reference`, `startDate`, `endDate` or `status` |
| `sortOrder` | `desc`      | `asc` or `desc` (newest first by default)                    |

### Success: `200`

Each contract has the same shape as in the create response, including `clientDetails`, `companyDetails` and `contractSorLineDetails` (each with its `sorLineDetails`).

```json
{
  "status": "success",
  "message": "Contracts retrieved successfully",
  "data": {
    "contracts": [],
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

### Errors

- **400 Validation failed**: an invalid or unknown query parameter, or a badly formed ID.
- **401 / 403**: not signed in / not an administrator or roofing planner.

---

## 5. Get Contract Details

`GET /api/v1/contracts/:id`

`:id` is the 24-char hex contract ID. There is no request body.

### Success: `200`

`data.contract` has the same shape as in the create response, including `clientDetails`, `companyDetails` and `contractSorLineDetails` (each with its `sorLineDetails`). The message is `Contract retrieved successfully`.

### Errors

- **400 Validation failed**: `Invalid contract ID format`.
- **401 / 403**: not signed in / not an administrator or roofing planner.
- **404**: `The selected contract was not found. Refresh the contract list and select it again`.

---

## 6. Update Contract

`PATCH /api/v1/contracts/:id`

### Request body

Send at least one field. Unknown fields are rejected. Each field follows the same rules as create.

`sorLineIds` is the **full list** the contract should have afterwards. Lines left in keep their agreed rate and values, new ids are copied from the SOR line as it is today, and lines left out are removed.

```json
{
  "endDate": "2027-03-31",
  "sorLineIds": ["673f443b2fcf79db12a34600", "673f443b2fcf79db12a34602"]
}
```

### Blocked changes

A field is blocked only when its value really changes.

| Change                  | Blocked while                                                      |
| ----------------------- | ------------------------------------------------------------------ |
| `clientId`, `companyId` | any job uses the contract                                          |
| `startDate`, `endDate`  | a job visit that is not cancelled would fall outside the new dates |
| `status` to `inactive`  | a job of the contract is not completed                             |
| Removing a SOR line     | a job visit has used it                                            |

After a company change every SOR line must belong to the new company, so send `sorLineIds` too. A new client or company must be linked to each other.

### Success: `200`

`data.contract` has the same shape as in the create response. The message is `Contract updated successfully`.

### Errors

Nothing is saved when an error is returned.

| Code  | Message                                                                                                                                       | `data`               |
| ----- | --------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- |
| `400` | `Validation failed`                                                                                                                           | `{ errors }`         |
| `404` | `The selected contract was not found. Refresh the contract list and select it again`                                                          | `null`               |
| `400` | `A contract with the reference <reference> already exists. Use a different reference`                                                         | `null`               |
| `400` | `The client and company of contract <reference> cannot be changed because <n> job(s) use it. Create a new contract instead`                   | `{ jobs }`           |
| `404` | `The selected company was not found. Refresh the company list and select it again`                                                            | `null`               |
| `404` | `The selected client was not found. Refresh the client list and select it again`                                                              | `null`               |
| `400` | `<client> is not linked to <company>, so the contract cannot be moved to them. Add the company to the client and try again`                   | `null`               |
| `400` | `End date cannot be before start date. Change one of the dates and try again`                                                                 | `null`               |
| `400` | `The dates of contract <reference> cannot be changed because <n> job visit(s) would fall outside them. Choose dates that include every visit` | `{ jobVisits }`      |
| `400` | `Contract <reference> cannot be made inactive because <n> job(s) are not completed. Complete them first`                                      | `{ unfinishedJobs }` |
| `400` | `The SOR lines <codes> cannot be removed because job visits have used them. Keep them on the contract`                                        | `{ sorLineIds }`     |
| `404` | `One or more of the selected SOR lines were not found. Refresh the SOR line list and select them again`                                       | `{ sorLineIds }`     |
| `400` | `The SOR lines <codes> do not belong to <company>. Select only SOR lines of that company`                                                     | `{ sorLineIds }`     |

---

## 7. Delete Contract

`DELETE /api/v1/contracts/:id`

Permanently deletes the contract and its SOR line copies. This cannot be undone. No request body.

### Success: `200`

```json
{
  "status": "success",
  "message": "Contract deleted successfully",
  "data": null
}
```

### Errors

- **400 Validation failed**: `Invalid contract ID format`.
- **400**: `Contract <reference> cannot be deleted because jobs or job visits use it. Make it inactive instead`, with `data: { jobs, jobVisitSorLines }`.
- **404**: `The selected contract was not found. Refresh the contract list and select it again`.

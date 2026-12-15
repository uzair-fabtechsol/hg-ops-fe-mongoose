# Companies API Integration Guide

This guide is the frontend contract for the Company Management APIs implemented by the backend. All paths below are relative to the backend origin (e.g. `http://localhost:5000`).

Base path: `/api/v1/companies`

TypeScript definitions for all payloads and responses are located in [`src/response-types/companyResponseTypes.ts`](../../src/response-types/companyResponseTypes.ts). Copy that file directly into your frontend project for end-to-end type safety.

---

## 1. General Integration Rules

- **Response Envelope**: Every response (success or failure) adheres to the standard JSON structure:
  ```json
  {
    "status": "success" | "fail" | "error",
    "message": "Human-readable summary message",
    "data": { ... } | null
  }
  ```
- **Strict Validation**: All query parameters and JSON request bodies undergo strict validation with Zod. Submitting unexpected/undocumented fields will result in `400 Validation failed`.
- **Authentication**: every company endpoint requires a signed-in user. The browser sends the `accessToken` cookie set by `POST /api/v1/auth/signin`, so call with credentials included. Without a valid cookie the response is `401` (`You are not logged in. Please sign in to continue`, or `Invalid or expired access token`). On `401` with an expired token, call `POST /api/v1/auth/rotate-token` and retry once. An inactive account gets `401 This account is inactive` and is logged out (see the Auth API).
- **Roles**: `roofingPlanner` can list and read companies; every other company endpoint is restricted to the `administrator` role. Roles without access get `403 You do not have permission to perform this action`.
- **Content-Type**: All mutating requests (`POST`, `PATCH`) must include `Content-Type: application/json`.
- **Database IDs**: Every company ID is a 24-character hexadecimal MongoDB ObjectId string (e.g. `6612abcde...`).
- **Company limit**: At most two companies may exist: one `"roofing"` company and one `"scaffolding"` company. Creating or changing a company to a type that already has a company is rejected.
- **Audit log**: successful creates, updates and deletes are recorded on the server. Reads and failed requests are not. This changes no request or response.

---

## 2. Company Data Model Shape

Every company entity returned by the backend has the following shape:

```json
{
  "id": "673f443b2fcf79db12a34567",
  "type": "roofing",
  "registeredBusinessName": "Houston Group Roofing Ltd",
  "companyNumber": "12345678",
  "vatNumber": "GB 123 4567 89",
  "email": "info@houstongroup.co.uk",
  "phone": "+44 113 123 4567",
  "fullAddress": "Unit 4 Valley Road, Leeds, LS1 4DY",
  "status": "active",
  "createdAt": "2026-11-21T15:30:00.000Z",
  "updatedAt": "2026-11-21T15:30:00.000Z"
}
```

### Field Definitions

| Field                    | Type                         | Description                                                          | Nullable / Optional     |
| ------------------------ | ---------------------------- | -------------------------------------------------------------------- | ----------------------- |
| `id`                     | `string`                     | 24-char hex MongoDB ObjectId                                         | No                      |
| `type`                   | `"roofing" \| "scaffolding"` | Company trade type                                                   | No                      |
| `registeredBusinessName` | `string`                     | Unique legal business name                                           | No                      |
| `companyNumber`          | `string \| null`             | Company registration number (unique if provided, format not checked) | Yes (`null` if omitted) |
| `vatNumber`              | `string \| null`             | VAT registration number (e.g. `GB 123 4567 89`)                      | Yes (`null` if omitted) |
| `email`                  | `string`                     | Primary business email address (stored in lowercase)                 | No                      |
| `phone`                  | `string \| null`             | Contact phone number                                                 | Yes (`null` if omitted) |
| `fullAddress`            | `string`                     | Full postal address                                                  | No                      |
| `status`                 | `"active" \| "inactive"`     | Operational status (defaults to `"active"`)                          | No                      |
| `createdAt`              | `string` (ISO-8601)          | Timestamp of creation                                                | No                      |
| `updatedAt`              | `string` (ISO-8601)          | Timestamp of last modification                                       | No                      |

---

## 3. Endpoints Overview

| Method   | Endpoint                | Description                                                                                      |
| -------- | ----------------------- | ------------------------------------------------------------------------------------------------ |
| `POST`   | `/api/v1/companies`     | Create a new company record (administrator only)                                                 |
| `GET`    | `/api/v1/companies`     | List companies with search, status filtering, and pagination (administrator and roofing planner) |
| `GET`    | `/api/v1/companies/:id` | Retrieve single company details by ID (administrator and roofing planner)                        |
| `PATCH`  | `/api/v1/companies/:id` | Update company fields (administrator only)                                                       |
| `DELETE` | `/api/v1/companies/:id` | Delete a company (administrator only)                                                            |

---

## 4. Endpoint Details

### 4.1 Create Company

`POST /api/v1/companies`

Creates a new company record. Validates that the company type slot, `registeredBusinessName`, and optional `companyNumber` are available and unique.

#### Request Body

```json
{
  "type": "roofing",
  "registeredBusinessName": "Houston Group Roofing Ltd",
  "companyNumber": "12345678",
  "vatNumber": "GB 123 4567 89",
  "email": "info@houstongroup.co.uk",
  "phone": "+44 113 123 4567",
  "fullAddress": "Unit 4 Valley Road, Leeds, LS1 4DY",
  "status": "active"
}
```

| Field                    | Rules                                                                  |
| ------------------------ | ---------------------------------------------------------------------- |
| `type`                   | **Required**, one of `"roofing"` or `"scaffolding"`.                   |
| `registeredBusinessName` | **Required**, non-empty trimmed string. Must be unique.                |
| `companyNumber`          | _Optional_, non-empty trimmed string. Must be unique if provided.      |
| `vatNumber`              | _Optional_, non-empty trimmed string.                                  |
| `email`                  | **Required**, valid email format.                                      |
| `phone`                  | _Optional_, non-empty trimmed string.                                  |
| `fullAddress`            | **Required**, non-empty trimmed string.                                |
| `status`                 | _Optional_, one of `"active"` or `"inactive"`. Defaults to `"active"`. |

#### Success Response

**Status**: `201 Created`

```json
{
  "status": "success",
  "message": "Company created successfully",
  "data": {
    "company": {
      "id": "673f443b2fcf79db12a34567",
      "type": "roofing",
      "registeredBusinessName": "Houston Group Roofing Ltd",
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
```

#### Error Responses

- **400 Validation failed**: Missing required fields or invalid email.
  ```json
  {
    "status": "fail",
    "message": "Validation failed",
    "data": {
      "errors": [
        {
          "field": "registeredBusinessName",
          "message": "Registered business name is required"
        }
      ]
    }
  }
  ```
- **400 Duplicate Name**:
  ```json
  {
    "status": "fail",
    "message": "A company with this registered business name already exists",
    "data": null
  }
  ```
- **400 Duplicate CRN**:
  ```json
  {
    "status": "fail",
    "message": "A company with this company registration number already exists",
    "data": null
  }
  ```
- **400 Company Type Already Used**:
  ```json
  {
    "status": "fail",
    "message": "A roofing company already exists. Only one roofing company is allowed",
    "data": null
  }
  ```
- **400 Company Collection Full**:
  ```json
  {
    "status": "fail",
    "message": "Only two companies are allowed: one roofing company and one scaffolding company",
    "data": null
  }
  ```

---

### 4.2 Get All Companies (Listing & Pagination)

`GET /api/v1/companies`

Returns a paginated list of companies, supporting search, status filtering, and sorting.

#### Query Parameters

| Parameter   | Type     | Default       | Description                                                                                                                       |
| ----------- | -------- | ------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `page`      | `number` | `1`           | Page number (integer >= 1).                                                                                                       |
| `limit`     | `number` | `10`          | Records per page (integer >= 1).                                                                                                  |
| `search`    | `string` | _(none)_      | Case-insensitive search across `registeredBusinessName`, `companyNumber`, and `vatNumber`. Special characters are safely escaped. |
| `status`    | `string` | _(none)_      | Filter by status: `"active"` or `"inactive"`.                                                                                     |
| `type`      | `string` | _(none)_      | Filter by company trade type: `"roofing"` or `"scaffolding"`.                                                                     |
| `sortBy`    | `string` | `"createdAt"` | Property name to sort by (e.g. `createdAt`, `registeredBusinessName`).                                                            |
| `sortOrder` | `string` | `"desc"`      | Sort direction: `"asc"` or `"desc"`. Default puts newest records on top.                                                          |

#### Example Request

```
GET /api/v1/companies?page=1&limit=10&status=active&search=Houston&sortBy=createdAt&sortOrder=desc
```

#### Success Response

**Status**: `200 OK`

```json
{
  "status": "success",
  "message": "Companies retrieved successfully",
  "data": {
    "companies": [
      {
        "id": "673f443b2fcf79db12a34567",
        "type": "roofing",
        "registeredBusinessName": "Houston Group Roofing Ltd",
        "companyNumber": "12345678",
        "vatNumber": "GB 123 4567 89",
        "email": "info@houstongroup.co.uk",
        "phone": "+44 113 123 4567",
        "fullAddress": "Unit 4 Valley Road, Leeds, LS1 4DY",
        "status": "active",
        "createdAt": "2026-11-21T15:30:00.000Z",
        "updatedAt": "2026-11-21T15:30:00.000Z"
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

---

### 4.3 Get Company Details

`GET /api/v1/companies/:id`

Retrieves a single company record by its 24-character hexadecimal ObjectId.

#### Success Response

**Status**: `200 OK`

```json
{
  "status": "success",
  "message": "Company retrieved successfully",
  "data": {
    "company": {
      "id": "673f443b2fcf79db12a34567",
      "type": "roofing",
      "registeredBusinessName": "Houston Group Roofing Ltd",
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
```

#### Error Responses

- **400 Validation failed**: a badly formed `:id` (`Invalid company ID format` in `data.errors`).
- **404 Not Found**:
  ```json
  {
    "status": "fail",
    "message": "Company not found",
    "data": null
  }
  ```

---

### 4.4 Update Company

`PATCH /api/v1/companies/:id`

Updates fields on an existing company. At least one field must be provided. Optional fields cannot be cleared to `null` or an empty string.

#### Request body (all fields optional)

| Field                    | Rules                                                        |
| ------------------------ | ------------------------------------------------------------ |
| `type`                   | `"roofing"` or `"scaffolding"`.                              |
| `registeredBusinessName` | Non-empty string. Must be unique among companies if changed. |
| `companyNumber`          | Non-empty string. Must be unique among companies if changed. |
| `vatNumber`              | Non-empty string.                                            |
| `email`                  | Valid email format. Stored in lowercase.                     |
| `phone`                  | Non-empty string.                                            |
| `fullAddress`            | Non-empty string.                                            |
| `status`                 | `"active"` or `"inactive"`.                                  |

```json
{
  "phone": "+44 113 987 6543",
  "status": "inactive"
}
```

#### Success: `200`

`data.company` has the same shape as in the create response. The message is `Company updated successfully`.

#### Errors

| Code  | Message                                                                                                                                                    | `data`                                             |
| ----- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------- |
| `400` | `Validation failed`                                                                                                                                        | `{ errors }`                                       |
| `404` | `Company not found`                                                                                                                                        | `null`                                             |
| `400` | `A company with this registered business name already exists`                                                                                              | `null`                                             |
| `400` | `A company with this company registration number already exists`                                                                                           | `null`                                             |
| `400` | `A <type> company already exists. Only one <type> company is allowed`                                                                                      | `null`                                             |
| `400` | `<company> cannot be made inactive because it has <n> active contract(s), <n> unfinished job(s) and <n> active gang(s). Complete or deactivate them first` | `{ activeContracts, unfinishedJobs, activeGangs }` |

Validation messages: `Invalid company ID format`, `At least one field must be provided for update`, `Registered business name cannot be empty`, `Please provide a valid email address`.

---

### 4.5 Delete Company

`DELETE /api/v1/companies/:id`

Permanently deletes a company that no user, client, SOR line, contract, job or gang uses. No request body.

#### Success: `200`

`data` is `null`. The message is `Company deleted successfully`.

#### Errors

- **400 Validation failed**: `Invalid company ID format`.
- **400**: `<company> cannot be deleted because other records use it (users: <n>, clients: <n>, SOR lines: <n>, contracts: <n>, jobs: <n>, gangs: <n>). Make the company inactive instead`, with `data: { users, clients, sorLines, contracts, jobs, gangs }`.
- **404**: `Company not found`.

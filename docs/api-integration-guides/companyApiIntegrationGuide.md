# Company API Integration Guide

The frontend contract for the Company APIs: create, list, read and update the legal entities that share the system (e.g. Houston Group Roofing and HG Scaffolding). Paths are relative to the backend origin (e.g. `http://localhost:5000`).

Base path: `/api/v1/companies`

TypeScript types for every request and response are in [`src/response-types/companyResponseType.ts`](../../src/response-types/companyResponseType.ts). Copy that file into the frontend project as it is: it has no imports.

---

## 1. General Rules

- **Response envelope.** Every response, success or error, has the shape `{ "status": "success" | "fail" | "error", "message": "...", "data": { ... } | null }`. `status` is `fail` for a `4xx` and `error` for a `5xx`.
- **Signed in, role-restricted.** Every company endpoint needs the `accessToken` cookie, so send requests with credentials included (`fetch(url, { credentials: "include" })`). `administrator` can use every endpoint; `roofingPlanner` can only list and read companies. Other roles get `403`. See the [Auth guide](./authApiIntegrationGuide.md) for sign-in, token rotation and inactive accounts.

  | Status | Message                                             | When                                                  |
  | ------ | --------------------------------------------------- | ----------------------------------------------------- |
  | `401`  | `You are not logged in. Please sign in to continue` | No `accessToken` cookie                               |
  | `401`  | `Invalid or expired access token`                   | Rotate the tokens, then retry once                    |
  | `401`  | `This account is inactive`                          | The account was deactivated; send the user to sign in |
  | `403`  | `You do not have permission to perform this action` | The role may not use this endpoint                    |

- **Origin check and rate limit.** As for every API: a request from an origin that is not allowed gets `403 Request origin is not allowed`, and all `/api` routes together allow 100 requests per IP per 30 minutes (`429`). Details in the [Auth guide](./authApiIntegrationGuide.md#1-general-rules).
- **Strict validation.** A missing, invalid or unknown field or query parameter returns `400 Validation failed`, with every problem in `data.errors[{ field, message }]`. `field` is `""` for an error about the whole body or query, such as an unknown field or an empty update.
- **Request body.** Send `Content-Type: application/json`. Malformed JSON returns `400 Invalid JSON in request body`; a body over 10 kB returns `413 Request body is too large`.
- **IDs and dates.** Ids are 24-character hexadecimal strings under `_id`. Dates are ISO 8601 strings in UTC.
- **Company limit.** At most two companies exist: one `roofing` company and one `scaffolding` company. Creating a company, or changing one to a type that another company already has, is refused.
- **Delete is guarded.** A company that other records use cannot be deleted; set its `status` to `inactive` instead.
- **Audit log.** A successful create, update or delete is recorded on the server (area `companies`). This changes no request or response.

---

## 2. Endpoints Overview

| Method   | Endpoint                | Description                                    | Roles                             |
| -------- | ----------------------- | ---------------------------------------------- | --------------------------------- |
| `POST`   | `/api/v1/companies`     | Create a company                               | `administrator`                   |
| `GET`    | `/api/v1/companies`     | List companies, with search, filter and paging | `administrator`, `roofingPlanner` |
| `GET`    | `/api/v1/companies/:id` | One company                                    | `administrator`, `roofingPlanner` |
| `PATCH`  | `/api/v1/companies/:id` | Update one or more fields of a company         | `administrator`                   |
| `DELETE` | `/api/v1/companies/:id` | Delete a company that nothing uses             | `administrator`                   |

---

## 3. The Company Record

```json
{
  "_id": "673f443b2fcf79db12a34560",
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

| Field                    | Type                         | Description                                                                                      |
| ------------------------ | ---------------------------- | ------------------------------------------------------------------------------------------------ |
| `_id`                    | `string`                     | The company's id                                                                                 |
| `type`                   | `"roofing" \| "scaffolding"` | The company's trade. Only one company per type                                                   |
| `registeredBusinessName` | `string`                     | The legal name. Unique: an exact match (same case) of another company's name is refused          |
| `companyNumber`          | `string \| null`             | Company registration number. Unique among the companies that have one; its format is not checked |
| `vatNumber`              | `string \| null`             | VAT number. Not unique, format not checked                                                       |
| `email`                  | `string`                     | Main email, stored in lowercase. Not unique                                                      |
| `phone`                  | `string \| null`             | Contact phone, format not checked                                                                |
| `fullAddress`            | `string`                     | Full postal address                                                                              |
| `status`                 | `"active" \| "inactive"`     | Default `active`                                                                                 |
| `createdAt`, `updatedAt` | `string`                     | When it was created and last changed                                                             |

The optional fields (`companyNumber`, `vatNumber`, `phone`) are `null` when not set, never missing.

---

## 4. Create a Company

`POST /api/v1/companies`

### Request body

| Field                    | Required | Rules                                                    |
| ------------------------ | -------- | -------------------------------------------------------- |
| `type`                   | Yes      | `roofing` or `scaffolding`; no other company may have it |
| `registeredBusinessName` | Yes      | Not empty; must not be taken                             |
| `companyNumber`          | No       | Not empty if sent; must not be taken                     |
| `vatNumber`              | No       | Not empty if sent                                        |
| `email`                  | Yes      | Valid email                                              |
| `phone`                  | No       | Not empty if sent                                        |
| `fullAddress`            | Yes      | Not empty                                                |
| `status`                 | No       | `active` or `inactive`; default `active`                 |

Every string is trimmed first, so `"  "` counts as empty. To leave an optional field unset, leave it out of the body: an empty string returns `400`, and `null` is not accepted.

```json
{
  "type": "roofing",
  "registeredBusinessName": "Houston Group Roofing Ltd",
  "companyNumber": "12345678",
  "vatNumber": "GB 123 4567 89",
  "email": "info@houstongroup.co.uk",
  "phone": "+44 113 123 4567",
  "fullAddress": "Unit 4 Valley Road, Leeds, LS1 4DY"
}
```

### Success: `201`

```json
{
  "status": "success",
  "message": "Company created successfully",
  "data": {
    "company": {
      "_id": "673f443b2fcf79db12a34560",
      "type": "roofing",
      "registeredBusinessName": "Houston Group Roofing Ltd",
      "companyNumber": "12345678",
      "vatNumber": "GB 123 4567 89",
      "email": "info@houstongroup.co.uk",
      "phone": "+44 113 123 4567",
      "fullAddress": "Unit 4 Valley Road, Leeds, LS1 4DY",
      "status": "active",
      "createdAt": "2026-12-08T10:00:00.000Z",
      "updatedAt": "2026-12-08T10:00:00.000Z"
    }
  }
}
```

### Errors

| Status | Message                                                                           | When                                                                         |
| ------ | --------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| `400`  | `Validation failed`                                                               | See the field messages below                                                 |
| `400`  | `A <type> company already exists. Only one <type> company is allowed`             | A company of this type exists (`<type>` is `roofing` or `scaffolding`)       |
| `400`  | `Only two companies are allowed: one roofing company and one scaffolding company` | Two companies already exist                                                  |
| `400`  | `A company with this registered business name already exists`                     | The name is taken                                                            |
| `400`  | `A company with this company registration number already exists`                  | The company number is taken                                                  |
| `400`  | `A record with this value already exists`                                         | Rare: another request saved the same type, name or number at the same moment |

The checks run in this order, and only the first problem is reported: type, company count, name, company number.

Field messages:

| Field                                 | Message                                                         |
| ------------------------------------- | --------------------------------------------------------------- |
| `registeredBusinessName`              | `Registered business name is required` (empty)                  |
| `email`                               | `Please provide a valid email address`                          |
| `fullAddress`                         | `Full address is required` (empty)                              |
| any required field                    | `Invalid input: expected string, received undefined` (left out) |
| `companyNumber`, `vatNumber`, `phone` | `Too small: expected string to have >=1 characters` (empty)     |
| `status`                              | `Invalid option: expected one of "active"\|"inactive"`          |
| `type`                                | `Invalid option: expected one of "roofing"\|"scaffolding"`      |
| `""`                                  | `Unrecognized key: "<name>"` (an unknown field)                 |

---

## 5. List Companies

`GET /api/v1/companies`

### Query parameters

All are optional.

| Parameter   | Type                       | Default     | Description                                                                                                                                                                                        |
| ----------- | -------------------------- | ----------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `search`    | `string`                   | none        | Case-insensitive; matches part of `registeredBusinessName`, `companyNumber` or `vatNumber`. Special characters match literally. Leave it out rather than sending it empty: `search=` returns `400` |
| `type`      | `roofing` \| `scaffolding` | none        | Only the company of this type                                                                                                                                                                      |
| `status`    | `active` \| `inactive`     | none        | Only companies with this status                                                                                                                                                                    |
| `page`      | integer `>= 1`             | `1`         | Page number                                                                                                                                                                                        |
| `limit`     | integer `>= 1`             | `10`        | Companies per page                                                                                                                                                                                 |
| `sortBy`    | `string`                   | `createdAt` | Field to sort on. Any field name is accepted; `createdAt`, `registeredBusinessName`, `companyNumber`, `status` and `type` are the useful ones                                                      |
| `sortOrder` | `asc` \| `desc`            | `desc`      | `desc` is newest first                                                                                                                                                                             |

Example: `GET /api/v1/companies?status=active&search=houston&sortBy=registeredBusinessName&sortOrder=asc`

The filter and the search combine (both must match). Companies with the same `sortBy` value keep a stable order across pages.

### Success: `200`

```json
{
  "status": "success",
  "message": "Companies retrieved successfully",
  "data": {
    "companies": [
      {
        "_id": "673f443b2fcf79db12a34560",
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

No match is not an error: `companies` is `[]` and `totalDocuments` is `0`. A `page` past the last one also returns an empty `companies`, with the real totals.

### Errors

| Status | Message             | When                                                                                                                                                                |
| ------ | ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `400`  | `Validation failed` | An empty `search`, an unknown `status` or `type`, a `page` or `limit` that is not an integer `>= 1`, a `sortOrder` other than `asc`/`desc`, or an unknown parameter |

---

## 6. One Company

`GET /api/v1/companies/:id`

### Success: `200`

```json
{
  "status": "success",
  "message": "Company retrieved successfully",
  "data": {
    "company": {
      "_id": "673f443b2fcf79db12a34560",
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

### Errors

| Status | Message             | When                                                             |
| ------ | ------------------- | ---------------------------------------------------------------- |
| `400`  | `Validation failed` | `:id` is not a 24-character hex id (`Invalid company ID format`) |
| `404`  | `Company not found` | No company has this id                                           |

---

## 7. Update a Company

`PATCH /api/v1/companies/:id`

Send only the fields to change, at least one. The fields and rules are those of [Create](#4-create-a-company), all optional.

```json
{ "phone": "+44 113 987 6543", "status": "inactive" }
```

- A field that has a value **cannot be cleared**: an empty string returns `400` and `null` is not accepted.
- Sending a company's own current type, name or company number is fine; only another company's counts as taken.

### Success: `200`

The message is `Company updated successfully`, and `data.company` is the whole updated company, with the same shape as in [Create](#success-201).

### Errors

| Status | Message                                                               | When                                                                         |
| ------ | --------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| `400`  | `Validation failed`                                                   | See below                                                                    |
| `404`  | `Company not found`                                                   | No company has this id                                                       |
| `400`  | `A <type> company already exists. Only one <type> company is allowed` | The new type belongs to another company                                      |
| `400`  | `A company with this registered business name already exists`         | The new name belongs to another company                                      |
| `400`  | `A company with this company registration number already exists`      | The new company number belongs to another company                            |
| `400`  | `A record with this value already exists`                             | Rare: another request saved the same type, name or number at the same moment |

When the update sends `type`, `status: "inactive"` or a new name, a missing company is reported (`404`) before any other check. The checks then run in this order: type, name, company number, the inactive guard.

Field messages are those of Create, except for empty values: `Registered business name cannot be empty` for the name, and `Too small: expected string to have >=1 characters` for every other field, `fullAddress` included. An empty body returns `At least one field must be provided for update` (with `field: ""`), and a badly formed `:id` returns `Invalid company ID format`.

---

## 8. Delete a Company

`DELETE /api/v1/companies/:id` (administrators only). No body. Success is `200` `Company deleted successfully` with `data: null`.

| Status | Message                                                                                                                                                                         | When                                                                                      |
| ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| `400`  | `Validation failed`                                                                                                                                                             | `:id` is not a 24-character hex id (`Invalid company ID format`)                          |
| `404`  | `Company not found`                                                                                                                                                             | No company has this id                                                                    |
| `400`  | `<company> cannot be deleted because other records use it (users: <n>, clients: <n>, SOR lines: <n>, contracts: <n>, jobs: <n>, gangs: <n>). Make the company inactive instead` | Records use it; `data` holds `users`, `clients`, `sorLines`, `contracts`, `jobs`, `gangs` |

---

## 9. Making a Company Inactive

An update with `status: "inactive"` on an active company returns `400` `<company> cannot be made inactive because it has <n> active contract(s), <n> unfinished job(s) and <n> active gang(s). Complete or deactivate them first` while it has such records. `data` holds `activeContracts`, `unfinishedJobs` and `activeGangs`.

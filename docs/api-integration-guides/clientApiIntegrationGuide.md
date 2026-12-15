# Client API Integration Guide

The frontend contract for the Client APIs: create, list, read, update, activate or deactivate, and delete the clients (the customers) who have contracts with the companies. Each client is linked to one or more companies. Paths are relative to the backend origin (e.g. `http://localhost:5000`).

Base path: `/api/v1/clients`

TypeScript types for every request and response are in [`src/response-types/clientResponseType.ts`](../../src/response-types/clientResponseType.ts). Copy that file into the frontend project as it is: it has no imports.

---

## 1. General Rules

- **Response envelope.** Every response, success or error, has the shape `{ "status": "success" | "fail" | "error", "message": "...", "data": { ... } | null }`. `status` is `fail` for a `4xx` and `error` for a `5xx`.
- **Signed in, role-restricted.** Every client endpoint needs the `accessToken` cookie, so send requests with credentials included (`fetch(url, { credentials: "include" })`). `administrator` can use every endpoint; `roofingPlanner` can only list and read clients. Other roles get `403`. See the [Auth guide](./authApiIntegrationGuide.md) for sign-in, token rotation and inactive accounts.

  | Status | Message                                             | When                                                  |
  | ------ | --------------------------------------------------- | ----------------------------------------------------- |
  | `401`  | `You are not logged in. Please sign in to continue` | No `accessToken` cookie                               |
  | `401`  | `Invalid or expired access token`                   | Rotate the tokens, then retry once                    |
  | `401`  | `This account is inactive`                          | The account was deactivated; send the user to sign in |
  | `403`  | `You do not have permission to perform this action` | The role may not use this endpoint                    |

- **Origin check and rate limit.** As for every API: a request from an origin that is not allowed gets `403 Request origin is not allowed`, and all `/api` routes together allow 100 requests per IP per 30 minutes (`429`). Details in the [Auth guide](./authApiIntegrationGuide.md#1-general-rules).
- **Strict validation.** A missing, invalid or unknown field or query parameter returns `400 Validation failed`, with every problem in `data.errors[{ field, message }]`. `field` is `""` for an error about the whole body or query, such as an unknown field or an empty update, and a path such as `source.type` or `companyIds.1` for a nested value.
- **Request body.** Send `Content-Type: application/json`. Malformed JSON returns `400 Invalid JSON in request body`; a body over 10 kB returns `413 Request body is too large`.
- **IDs and dates.** Ids are 24-character hexadecimal strings under `_id`. Dates are ISO 8601 strings in UTC.
- **Looked-up records.** A client's companies are returned as `companyDetails`, and `companyIds` is left out. Read a company's id from its `_id`. Send `companyIds` (ids) when you create or update.
- **Audit log.** A successful create, update, status change or delete is recorded on the server (area `clients`). This changes no request or response.

---

## 2. Endpoints Overview

| Method   | Endpoint                     | Description                                                | Roles                             |
| -------- | ---------------------------- | ---------------------------------------------------------- | --------------------------------- |
| `POST`   | `/api/v1/clients`            | Create a client linked to one or more companies            | `administrator`                   |
| `GET`    | `/api/v1/clients`            | List clients, with search, filters and paging              | `administrator`, `roofingPlanner` |
| `GET`    | `/api/v1/clients/:id`        | One client with its companies                              | `administrator`, `roofingPlanner` |
| `PATCH`  | `/api/v1/clients/:id/status` | Activate or deactivate a client                            | `administrator`                   |
| `PATCH`  | `/api/v1/clients/:id`        | Update one or more fields of a client, including companies | `administrator`                   |
| `DELETE` | `/api/v1/clients/:id`        | Delete a client that has no jobs or contracts              | `administrator`                   |

---

## 3. The Client

```json
{
  "_id": "6758b8d9e4b0a1b2c3d4ea00",
  "fullName": "Jane Smith",
  "clientType": "business",
  "registeredBusinessName": "Smith Developments Ltd",
  "companyNumber": "08765432",
  "vatNumber": null,
  "email": "jane@smithdevelopments.co.uk",
  "phone": "+44 113 555 0100",
  "fullAddress": "12 High Street, Leeds, LS1 2AB",
  "source": {
    "type": "platform",
    "platformName": "Checkatrade",
    "platformReference": "CT-48213",
    "description": null
  },
  "status": "active",
  "notes": null,
  "createdAt": "2026-12-09T10:00:00.000Z",
  "updatedAt": "2026-12-09T10:00:00.000Z",
  "companyDetails": [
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
  ]
}
```

| Field                                                  | Type                     | Description                                                                                                                                     |
| ------------------------------------------------------ | ------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| `_id`                                                  | `string`                 | The client's id                                                                                                                                 |
| `fullName`                                             | `string`                 | The client's name                                                                                                                               |
| `clientType`                                           | `individual \| business` | A business client has the business details below; an individual does not                                                                        |
| `registeredBusinessName`, `companyNumber`, `vatNumber` | `string \| null`         | Business details. `registeredBusinessName` is set for a business; all three are `null` for an individual                                        |
| `email`                                                | `string`                 | Stored in lowercase. Not unique: two clients may share an email                                                                                 |
| `phone`, `fullAddress`                                 | `string`                 | Contact details; their format is not checked                                                                                                    |
| `source`                                               | `object`                 | Where the client came from (below)                                                                                                              |
| `status`                                               | `active \| inactive`     | Default `active`                                                                                                                                |
| `notes`                                                | `string \| null`         | Free text                                                                                                                                       |
| `companyDetails`                                       | `Company[]`              | The companies the client is linked to: at least one. Same shape as in the [Company guide](./companyApiIntegrationGuide.md#3-the-company-record) |
| `createdAt`, `updatedAt`                               | `string`                 | When it was created and last changed                                                                                                            |

**`source`** has `type` (`private` or `platform`), `platformName`, `platformReference` and `description`. A `platform` source needs both `platformName` and `platformReference`; a `private` one cannot have them. `description` is allowed for both. Unset values are `null`, never missing.

**The type rules.** A `business` client must have a `registeredBusinessName`. An `individual` client cannot have a `registeredBusinessName`, `companyNumber` or `vatNumber`. Both rules are checked on every create and update, against the values the client would have afterwards.

---

## 4. Create a Client

`POST /api/v1/clients`

### Request body

| Field                    | Required | Rules                                                                       |
| ------------------------ | -------- | --------------------------------------------------------------------------- |
| `fullName`               | Yes      | Not empty                                                                   |
| `clientType`             | Yes      | `individual` or `business`                                                  |
| `registeredBusinessName` | No       | Not empty if sent. Required for a business, not allowed for an individual   |
| `companyNumber`          | No       | Not empty if sent. Not allowed for an individual                            |
| `vatNumber`              | No       | Not empty if sent. Not allowed for an individual                            |
| `email`                  | Yes      | Valid email; trimmed and lowercased                                         |
| `phone`                  | Yes      | Not empty                                                                   |
| `fullAddress`            | Yes      | Not empty                                                                   |
| `source`                 | Yes      | `{ type, platformName?, platformReference?, description? }`, no other keys  |
| `status`                 | No       | `active` or `inactive`; default `active`                                    |
| `notes`                  | No       | Not empty if sent                                                           |
| `companyIds`             | Yes      | Array of company ids: at least one, no duplicates, every company must exist |

Every string is trimmed first, so `"  "` counts as empty. To leave an optional field unset, leave it out of the body: an empty string returns `400`, and `null` is not accepted on create.

```json
{
  "fullName": "Jane Smith",
  "clientType": "business",
  "registeredBusinessName": "Smith Developments Ltd",
  "companyNumber": "08765432",
  "email": "jane@smithdevelopments.co.uk",
  "phone": "+44 113 555 0100",
  "fullAddress": "12 High Street, Leeds, LS1 2AB",
  "source": {
    "type": "platform",
    "platformName": "Checkatrade",
    "platformReference": "CT-48213"
  },
  "companyIds": ["673f443b2fcf79db12a34560"]
}
```

### Success: `201`

The message is `Client created successfully`, and `data.client` is the client with its `companyDetails`, as in [section 3](#3-the-client).

### Errors

| Status | Message                                                                                                                                   | When                                                         | `data`           |
| ------ | ----------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------ | ---------------- |
| `400`  | `Validation failed`                                                                                                                       | See the field messages below                                 | `{ errors }`     |
| `400`  | `<name> is a business client, so a registered business name is required. Add it and try again`                                            | `clientType` is `business` without `registeredBusinessName`  |                  |
| `400`  | `<name> is an individual client, so business details are not allowed. Remove the registered business name, company number and VAT number` | `clientType` is `individual` with any business detail        |                  |
| `400`  | `<name> came from a platform, so both the platform name and the platform reference are required. Add them and try again`                  | `source.type` is `platform` and one is missing               |                  |
| `400`  | `<name> is a private client, so a platform name and reference are not allowed. Remove them or set the source type to platform`            | `source.type` is `private` with a platform name or reference |                  |
| `404`  | `One or more of the selected companies were not found. Refresh the company list and select them again`                                    | A company id matches no company                              | `{ companyIds }` |

`<name>` is the client's `fullName`. The checks run in this order: validation, the business details, the platform details, then the companies, so only the first problem is reported.

Field messages (`400 Validation failed`):

| Field                                                                                                                                    | Message                                                                                                                                     |
| ---------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `fullName`                                                                                                                               | `Full name is required` (empty)                                                                                                             |
| `phone`                                                                                                                                  | `Phone is required` (empty)                                                                                                                 |
| `fullAddress`                                                                                                                            | `Full address is required` (empty)                                                                                                          |
| `email`                                                                                                                                  | `Please provide a valid email address`                                                                                                      |
| `clientType`                                                                                                                             | `Invalid option: expected one of "individual"\|"business"` (also when left out)                                                             |
| `source`                                                                                                                                 | `Invalid input: expected object, received undefined` (left out)                                                                             |
| `source.type`                                                                                                                            | `Invalid option: expected one of "private"\|"platform"`                                                                                     |
| `status`                                                                                                                                 | `Invalid option: expected one of "active"\|"inactive"`                                                                                      |
| `companyIds`                                                                                                                             | `At least one company is required`, `Duplicate company IDs are not allowed`, `Invalid input: expected array, received undefined` (left out) |
| `companyIds.<n>`                                                                                                                         | `Invalid company ID format` (the `n`th id, counted from 0)                                                                                  |
| `registeredBusinessName`, `companyNumber`, `vatNumber`, `notes`, `source.platformName`, `source.platformReference`, `source.description` | `Too small: expected string to have >=1 characters` (empty)                                                                                 |
| any required string                                                                                                                      | `Invalid input: expected string, received undefined` (left out)                                                                             |
| `""` or `source`                                                                                                                         | `Unrecognized key: "<name>"` (an unknown field; for `source`, an unknown key inside it)                                                     |

---

## 5. List Clients

`GET /api/v1/clients`

### Query parameters

All are optional.

| Parameter    | Type                                                             | Default     | Description                                                                                                                                                                                                |
| ------------ | ---------------------------------------------------------------- | ----------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `search`     | `string`                                                         | none        | Case-insensitive; matches part of `fullName`, `email`, `registeredBusinessName` or `companyNumber`. Special characters match literally. Leave it out rather than sending it empty: `search=` returns `400` |
| `clientType` | `individual` \| `business`                                       | none        | Only clients of this type                                                                                                                                                                                  |
| `sourceType` | `private` \| `platform`                                          | none        | Only clients whose `source.type` is this                                                                                                                                                                   |
| `companyId`  | company id                                                       | none        | Only clients linked to this company, even if they also belong to others                                                                                                                                    |
| `status`     | `active` \| `inactive`                                           | none        | Only clients with this status                                                                                                                                                                              |
| `page`       | integer `>= 1`                                                   | `1`         | Page number                                                                                                                                                                                                |
| `limit`      | integer `1` to `100`                                             | `10`        | Clients per page                                                                                                                                                                                           |
| `sortBy`     | `createdAt` \| `fullName` \| `email` \| `registeredBusinessName` | `createdAt` | Field to sort on                                                                                                                                                                                           |
| `sortOrder`  | `asc` \| `desc`                                                  | `desc`      | `desc` is newest first                                                                                                                                                                                     |

Example: `GET /api/v1/clients?clientType=business&status=active&search=smith&sortBy=fullName&sortOrder=asc`

The filters and the search combine (all must match). Clients with the same `sortBy` value keep a stable order across pages. Sorting by text is case-sensitive: capitals come before lowercase letters.

### Success: `200`

```json
{
  "status": "success",
  "message": "Clients retrieved successfully",
  "data": {
    "clients": [{ "...": "clients, section 3" }],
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

Each client has its `companyDetails`. No match is not an error: `clients` is `[]` and `totalDocuments` is `0`. A `page` past the last one also returns an empty `clients`, with the real totals. In `companyDetails`, the companies are in the order of the company records, not the order of the `companyIds` that were sent.

### Errors

| Status | Message             | When                                                                                                                                                                                                                                                                                            |
| ------ | ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `400`  | `Validation failed` | An empty `search`, an unknown `clientType`, `sourceType` or `status`, a `companyId` that is not a 24-character hex id (`Invalid company ID format`), a `page` that is not an integer `>= 1`, a `limit` outside `1` to `100`, a `sortBy` or `sortOrder` not in the list, or an unknown parameter |

---

## 6. Activate or Deactivate a Client

`PATCH /api/v1/clients/:id/status`

### Request body

| Field    | Required | Rules                  |
| -------- | -------- | ---------------------- |
| `status` | Yes      | `active` or `inactive` |

```json
{ "status": "inactive" }
```

Setting the status a client already has is not an error.

### Success: `200`

The message is `Client status updated successfully`, and `data.client` is the whole client with its `companyDetails`.

### Errors

| Status | Message                                                                          | When                                                                                                                              |
| ------ | -------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `400`  | `Validation failed`                                                              | `status` missing or unknown, any other field (`Unrecognized key: "<name>"`), or a badly formed `:id` (`Invalid client ID format`) |
| `404`  | `The selected client was not found. Refresh the client list and select it again` | No client has this id                                                                                                             |
| `409`  | `The client was changed by another request. Please try again`                    | Another update saved at the same moment; reload and retry                                                                         |

A status change is checked like an update (section 7), so it can also return the business and platform errors of [Create](#errors) if the stored client already breaks those rules.

---

## 7. Update a Client

`PATCH /api/v1/clients/:id`

Send only the fields to change, at least one. The fields are those of [Create](#4-create-a-client), all optional, with these differences:

- **`source` replaces the whole source.** Send every value the source should have: a platform detail left out becomes `null`.
- **`companyIds` replaces the whole list.** Send every company the client should keep. At least one, no duplicates.
- **`null` clears a value** for `companyNumber`, `vatNumber` and `notes`. Other fields cannot be cleared: an empty string returns `400`.
- **Changing `clientType`.** To `individual`: the stored business details are removed, so send nothing for them. To `business`: send `registeredBusinessName` in the same request (and `companyNumber` and `vatNumber` if wanted). Sending a business detail for an individual returns `400`.
- A business client's stored business details are kept when you change other fields.

```json
{
  "phone": "+44 113 555 0199",
  "vatNumber": null,
  "companyIds": ["673f443b2fcf79db12a34560", "673f443b2fcf79db12a34561"]
}
```

### Success: `200`

The message is `Client updated successfully`, and `data.client` is the whole updated client with its `companyDetails`.

### Errors

| Status | Message                                                                                                                           | When                                                                         | `data`                |
| ------ | --------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- | --------------------- |
| `400`  | `Validation failed`                                                                                                               | Field messages as in Create, with the differences below                      | `{ errors }`          |
| `404`  | `The selected client was not found. Refresh the client list and select it again`                                                  | No client has this id                                                        |                       |
| `400`  | The business and platform messages of [Create](#errors)                                                                           | The client, as it would be after the update, breaks the type or source rules |                       |
| `404`  | `One or more of the selected companies were not found. Refresh the company list and select them again`                            | A company being added matches no company                                     | `{ companyIds }`      |
| `400`  | `A company cannot be removed from <name> because it has <n> job(s) and <n> contract(s) with them. Keep the company on the client` | A company being removed has jobs or contracts with this client               | `{ jobs, contracts }` |
| `409`  | `The client was changed by another request. Please try again`                                                                     | Another update saved at the same moment; reload and retry                    |                       |

Differences in the field messages: an empty body returns `Send at least one field to update` (with `field: ""`), `companyNumber`, `vatNumber` and `notes` accept `null`, and a badly formed `:id` returns `Invalid client ID format`. Only companies being **added** are checked for existing; companies the client already has are kept as they are.

---

## 8. Delete a Client

`DELETE /api/v1/clients/:id`

No body. Deleting is permanent. A client that has jobs or contracts cannot be deleted: set it to `inactive` instead.

### Success: `200`

```json
{
  "status": "success",
  "message": "Client deleted successfully",
  "data": null
}
```

### Errors

| Status | Message                                                                                                       | When                                                            | `data`                |
| ------ | ------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------- | --------------------- |
| `400`  | `Validation failed`                                                                                           | `:id` is not a 24-character hex id (`Invalid client ID format`) | `{ errors }`          |
| `404`  | `The selected client was not found. Refresh the client list and select it again`                              | No client has this id, e.g. it was already deleted              |                       |
| `400`  | `<name> cannot be deleted because they have <n> job(s) and <n> contract(s). Make the client inactive instead` | The client has jobs or contracts                                | `{ jobs, contracts }` |

---

## 9. One Client

`GET /api/v1/clients/:id`

### Success: `200`

The message is `Client retrieved successfully`, and `data.client` is the whole client with its `companyDetails` (section 3).

```json
{
  "status": "success",
  "message": "Client retrieved successfully",
  "data": { "client": { "...": "the client, section 3" } }
}
```

### Errors

| Status | Message                                                                          | When                                                            | `data`       |
| ------ | -------------------------------------------------------------------------------- | --------------------------------------------------------------- | ------------ |
| `400`  | `Validation failed`                                                              | `:id` is not a 24-character hex id (`Invalid client ID format`) | `{ errors }` |
| `404`  | `The selected client was not found. Refresh the client list and select it again` | No client has this id                                           |              |

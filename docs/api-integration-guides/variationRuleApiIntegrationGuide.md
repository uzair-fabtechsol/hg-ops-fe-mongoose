# Variation Rule API Integration Guide

The frontend contract for the Variation Rule APIs: create, list and update the variation rules, each a title and a description that administrators maintain. Paths are relative to the backend origin (e.g. `http://localhost:5000`).

Base path: `/api/v1/variation-rules`

TypeScript types for every request and response are in [`src/response-types/variationRuleResponseType.ts`](../../src/response-types/variationRuleResponseType.ts). Copy that file into the frontend project as it is: it has no imports.

---

## 1. General Rules

- **Response envelope.** Every response, success or error, has the shape `{ "status": "success" | "fail" | "error", "message": "...", "data": { ... } | null }`. `status` is `fail` for a `4xx` and `error` for a `5xx`.
- **Signed in.** Every endpoint needs the `accessToken` cookie, so send requests with credentials included (`fetch(url, { credentials: "include" })`). Any signed-in user can **list** the rules; only an `administrator` can **create, update or delete** them (`403` otherwise). See the [Auth guide](./authApiIntegrationGuide.md) for sign-in, token rotation and inactive accounts.

  | Status | Message                                             | When                                                     |
  | ------ | --------------------------------------------------- | -------------------------------------------------------- |
  | `401`  | `You are not logged in. Please sign in to continue` | No `accessToken` cookie                                  |
  | `401`  | `Invalid or expired access token`                   | Rotate the tokens, then retry once                       |
  | `401`  | `This account is inactive`                          | The account was deactivated; send the user to sign in    |
  | `403`  | `You do not have permission to perform this action` | Create or update by a user who is not an `administrator` |

- **Origin check and rate limit.** As for every API: a request from an origin that is not allowed gets `403 Request origin is not allowed`, and all `/api` routes together allow 100 requests per IP per 30 minutes (`429`). Details in the [Auth guide](./authApiIntegrationGuide.md#1-general-rules).
- **Strict validation.** A missing, invalid or unknown field or query parameter returns `400 Validation failed`, with every problem in `data.errors[{ field, message }]`. `field` is `""` for an error about the whole body or query, such as an unknown field or an empty update.
- **Request body.** Send `Content-Type: application/json`. Malformed JSON returns `400 Invalid JSON in request body`; a body over 10 kB returns `413 Request body is too large`.
- **IDs and dates.** Ids are 24-character hexadecimal strings under `_id`. Dates are ISO 8601 strings in UTC.
- **No single read.** There is no endpoint for one rule: read it from the list, or from the response of a create or update.
- **Audit log.** A successful create, update or delete is recorded on the server (area `variationRules`). This changes no request or response.

---

## 2. Endpoints Overview

| Method   | Endpoint                             | Who                | Description                                      |
| -------- | ------------------------------------ | ------------------ | ------------------------------------------------ |
| `POST`   | `/api/v1/variation-rules`            | Administrators     | Create a rule                                    |
| `GET`    | `/api/v1/variation-rules`            | Any signed-in user | List rules, with search, filter and paging       |
| `PATCH`  | `/api/v1/variation-rules/:id`        | Administrators     | Update one or more of title, description, status |
| `PATCH`  | `/api/v1/variation-rules/:id/status` | Administrators     | Change only the status                           |
| `DELETE` | `/api/v1/variation-rules/:id`        | Administrators     | Delete a rule                                    |

---

## 3. The Variation Rule

```json
{
  "_id": "6755e5a6e4b0a1b2c3d4e700",
  "title": "Extra ridge tiles",
  "description": "Ridge tiles beyond the quoted length are charged per metre",
  "status": "active",
  "createdAt": "2026-12-08T10:00:00.000Z",
  "updatedAt": "2026-12-08T10:00:00.000Z"
}
```

| Field                    | Type                     | Description                                    |
| ------------------------ | ------------------------ | ---------------------------------------------- |
| `_id`                    | `string`                 | The rule's id                                  |
| `title`                  | `string`                 | Short name. Not unique: two rules may share it |
| `description`            | `string`                 | The rule itself                                |
| `status`                 | `"active" \| "inactive"` | Default `active`                               |
| `createdAt`, `updatedAt` | `string`                 | When it was created and last changed           |

---

## 4. Create a Rule

`POST /api/v1/variation-rules`

### Request body

| Field         | Required | Rules                                    |
| ------------- | -------- | ---------------------------------------- |
| `title`       | Yes      | Not empty                                |
| `description` | Yes      | Not empty                                |
| `status`      | No       | `active` or `inactive`; default `active` |

Every string is trimmed first, so `"  "` counts as empty.

```json
{
  "title": "Extra ridge tiles",
  "description": "Ridge tiles beyond the quoted length are charged per metre"
}
```

### Success: `201`

```json
{
  "status": "success",
  "message": "Variation rule created successfully",
  "data": {
    "variationRule": {
      "_id": "6755e5a6e4b0a1b2c3d4e700",
      "title": "Extra ridge tiles",
      "description": "Ridge tiles beyond the quoted length are charged per metre",
      "status": "active",
      "createdAt": "2026-12-08T10:00:00.000Z",
      "updatedAt": "2026-12-08T10:00:00.000Z"
    }
  }
}
```

### Errors

`400 Validation failed`, with these field messages:

| Field                  | Message                                                                         |
| ---------------------- | ------------------------------------------------------------------------------- |
| `title`                | `Title is required` (empty)                                                     |
| `description`          | `Description is required` (empty)                                               |
| `title`, `description` | `Invalid input: expected string, received undefined` (left out; or `null` etc.) |
| `status`               | `Invalid option: expected one of "active"\|"inactive"`                          |
| `""`                   | `Unrecognized key: "<name>"` (an unknown field)                                 |

---

## 5. List Rules

`GET /api/v1/variation-rules`

### Query parameters

All are optional.

| Parameter   | Type                   | Default     | Description                                                                                                                                                        |
| ----------- | ---------------------- | ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `search`    | `string`               | none        | Case-insensitive; matches part of `title` or `description`. Special characters match literally. Leave it out rather than sending it empty: `search=` returns `400` |
| `status`    | `active` \| `inactive` | none        | Only rules with this status                                                                                                                                        |
| `page`      | integer `>= 1`         | `1`         | Page number                                                                                                                                                        |
| `limit`     | integer `1` to `100`   | `10`        | Rules per page                                                                                                                                                     |
| `sortBy`    | `createdAt` \| `title` | `createdAt` | Field to sort on                                                                                                                                                   |
| `sortOrder` | `asc` \| `desc`        | `desc`      | `desc` is newest first                                                                                                                                             |

Example: `GET /api/v1/variation-rules?status=active&search=ridge&sortBy=title&sortOrder=asc`

The filter and the search combine (both must match). Rules with the same `sortBy` value keep a stable order across pages. Sorting by `title` is case-sensitive: capitals come before lowercase letters.

### Success: `200`

```json
{
  "status": "success",
  "message": "Variation rules retrieved successfully",
  "data": {
    "variationRules": [
      {
        "_id": "6755e5a6e4b0a1b2c3d4e700",
        "title": "Extra ridge tiles",
        "description": "Ridge tiles beyond the quoted length are charged per metre",
        "status": "active",
        "createdAt": "2026-12-08T10:00:00.000Z",
        "updatedAt": "2026-12-08T10:00:00.000Z"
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

No match is not an error: `variationRules` is `[]` and `totalDocuments` is `0`. A `page` past the last one also returns an empty `variationRules`, with the real totals.

### Errors

| Status | Message             | When                                                                                                                                                                               |
| ------ | ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `400`  | `Validation failed` | An empty `search`, an unknown `status`, a `page` that is not an integer `>= 1`, a `limit` outside `1` to `100`, a `sortBy` or `sortOrder` not in the list, or an unknown parameter |

---

## 6. Update a Rule

`PATCH /api/v1/variation-rules/:id`

Send only the fields to change, at least one: `title`, `description` and `status`, with the rules of [Create](#4-create-a-rule), all optional.

```json
{
  "description": "Ridge tiles beyond the quoted length are charged per linear metre"
}
```

### Success: `200`

The message is `Variation rule updated successfully`, and `data.variationRule` is the whole updated rule, with the same shape as in [Create](#success-201).

### Errors

| Status | Message                    | When                |
| ------ | -------------------------- | ------------------- |
| `400`  | `Validation failed`        | See below           |
| `404`  | `Variation rule not found` | No rule has this id |

Field messages are those of Create, except for empty values: `Title cannot be empty` and `Description cannot be empty`. An empty body returns `At least one field must be provided for update` (with `field: ""`), and a badly formed `:id` returns `Invalid variation rule ID format`.

---

## 7. Change a Rule's Status

`PATCH /api/v1/variation-rules/:id/status`

The same as an update that sends only `status`, kept as its own endpoint for an activate/deactivate switch. Setting the status a rule already has is not an error.

### Request body

| Field    | Required | Rules                  |
| -------- | -------- | ---------------------- |
| `status` | Yes      | `active` or `inactive` |

```json
{ "status": "inactive" }
```

### Success: `200`

The message is `Variation rule status updated successfully`, and `data.variationRule` is the whole updated rule, with the same shape as in [Create](#success-201).

### Errors

| Status | Message                    | When                                                                                                                                                                                               |
| ------ | -------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `400`  | `Validation failed`        | `status` missing or unknown (`Invalid option: expected one of "active"\|"inactive"`), any other field (`Unrecognized key: "<name>"`), or a badly formed `:id` (`Invalid variation rule ID format`) |
| `404`  | `Variation rule not found` | No rule has this id                                                                                                                                                                                |

---

## 8. Delete a Rule

`DELETE /api/v1/variation-rules/:id`

Permanently deletes the rule. No request body. Confirm with the user first; to keep the rule but hide it, set its `status` to `inactive`.

Success is `200` `Variation rule deleted successfully` with `data: null`.

| Status | Message                    | When                               |
| ------ | -------------------------- | ---------------------------------- |
| `400`  | `Validation failed`        | `Invalid variation rule ID format` |
| `404`  | `Variation rule not found` | No rule has this id                |

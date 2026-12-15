# SOR Line API Integration Guide

SOR lines are a company's schedule of rates. Base path: `/api/v1/sor-lines`. Types are in [`sorLineResponseType.ts`](../../src/response-types/sorLineResponseType.ts).

## 1. General Rules

- Every response is `{ status, message, data }`.
- **Administrators only**, with the `accessToken` cookie (send credentials). `401` and `403` messages are in the [Auth guide](./authApiIntegrationGuide.md), as are the origin check and rate limit.
- An invalid or unknown field or parameter returns `400 Validation failed` with `data.errors[{ field, message }]`.
- **Money:** send `rate` in pounds (`5.99`); responses return `rateInPence` (`599`).
- Responses return the company as `companyDetails`; there is no `companyId` in a response.
- `code` is not unique.

## 2. Endpoints

| Method   | Endpoint                | Success                                                                    |
| -------- | ----------------------- | -------------------------------------------------------------------------- |
| `POST`   | `/api/v1/sor-lines`     | `201 SOR line created successfully`, `data.sorLine`                        |
| `GET`    | `/api/v1/sor-lines`     | `200 SOR lines retrieved successfully`, `data.sorLines`, `data.pagination` |
| `PATCH`  | `/api/v1/sor-lines/:id` | `200 SOR line updated successfully`, `data.sorLine`                        |
| `DELETE` | `/api/v1/sor-lines/:id` | `200 SOR line deleted successfully`, `data: null`                          |

## 3. Create and Update

| Field         | Create   | Rules                                                                     |
| ------------- | -------- | ------------------------------------------------------------------------- |
| `code`        | Required | Not empty after trimming                                                  |
| `description` | Required | Not empty after trimming                                                  |
| `unit`        | Required | `M2`, `M`, `M3`, `EACH`, `PAIR`, `ITEM`, `HOUR`, `WEEK`                   |
| `rate`        | Required | JSON number greater than 0, at most 2 decimal places, at most 21474836.47 |
| `status`      | Optional | `active` (default) or `inactive`                                          |
| `companyId`   | Required | Id of an existing company                                                 |

An update takes the same fields, all optional, at least one.

```json
{
  "code": "R100",
  "description": "Strip and re-felt",
  "unit": "M2",
  "rate": 18.5,
  "companyId": "6755e5a6e4b0a1b2c3d4e100"
}
```

Messages: `Code is required`, `Description is required` (create); `Code cannot be empty`, `Description cannot be empty`, `At least one field must be provided for update` (update, `field: ""` for the last); `Rate must be greater than 0`, `Rate is too large`, `Rate can have at most 2 decimal places`, `Invalid company ID format`.

## 4. List

| Parameter                     | Default     | Description                                                            |
| ----------------------------- | ----------- | ---------------------------------------------------------------------- |
| `search`                      | none        | Case-insensitive part of `code` or `description`; do not send it empty |
| `status`, `unit`, `companyId` | none        | Exact filters, combined                                                |
| `page`, `limit`               | `1`, `10`   | `limit` at most 100                                                    |
| `sortBy`                      | `createdAt` | `createdAt`, `code`, `description`, `unit`, `rateInPence`, `status`    |
| `sortOrder`                   | `desc`      | `asc` or `desc`                                                        |

For a company's price list: `?companyId=<id>&status=active&sortBy=code&sortOrder=asc`.

## 5. Example Line

```json
{
  "_id": "6755e5a6e4b0a1b2c3d4e900",
  "code": "R100",
  "description": "Strip and re-felt",
  "unit": "M2",
  "rateInPence": 1850,
  "status": "active",
  "companyDetails": {
    "_id": "6755e5a6e4b0a1b2c3d4e100",
    "...": "the whole company"
  },
  "createdAt": "2026-12-10T10:00:00.000Z",
  "updatedAt": "2026-12-10T10:00:00.000Z"
}
```

## 6. Errors

| Status | Message                                                                                                | When                                                                            |
| ------ | ------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------- |
| `400`  | `Validation failed`                                                                                    | See above; a badly formed `:id` gives `Invalid SOR line ID format`              |
| `404`  | `SOR line not found`                                                                                   | Update, delete                                                                  |
| `404`  | `Company not found`                                                                                    | Create, update                                                                  |
| `400`  | `<code> cannot be deleted because it is used on <n> contract(s). Set the SOR line to inactive instead` | Delete; `data.contracts` holds the count. Offer to set the status to `inactive` |

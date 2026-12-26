# Van API Integration Guide

Vans carry the material a roofing gang uses. Base path: `/api/v1/vans`. Types are in [`vanResponseType.ts`](../../src/response-types/vanResponseType.ts).

## 1. General Rules

- Every response is `{ status, message, data }`.
- Signed in, with the `accessToken` cookie (send credentials). **Every van API is for administrators only.** Every other role gets `403`. `401` and `403` messages are in the [Auth guide](./authApiIntegrationGuide.md), as are the origin check and rate limit.
- An invalid or unknown field or parameter returns `400 Validation failed` with `data.errors[{ field, message }]`.
- `registrationNumber` and `name` are each unique. The registration number is saved in capitals with single spaces.
- Only a roofing gang can have a van, and only one.
- Requests send `gangId`; responses return `gangDetails` (`null` when unassigned).
- A van's stock is handled by the [Van Stock APIs](./vanStockApiIntegrationGuide.md). A van with stock history cannot be deleted; set it to `inactive` instead.

## 2. Endpoints

| Method   | Endpoint           | Success                                                           |
| -------- | ------------------ | ----------------------------------------------------------------- |
| `POST`   | `/api/v1/vans`     | `201 Van created successfully`, `data.van`                        |
| `GET`    | `/api/v1/vans`     | `200 Vans retrieved successfully`, `data.vans`, `data.pagination` |
| `GET`    | `/api/v1/vans/:id` | `200 Van retrieved successfully`, `data.van`                      |
| `PATCH`  | `/api/v1/vans/:id` | `200 Van updated successfully`, `data.van`                        |
| `DELETE` | `/api/v1/vans/:id` | `200 Van deleted successfully`, `data: null`                      |

## 3. Create and Update

| Field                | Create   | Rules                                             |
| -------------------- | -------- | ------------------------------------------------- |
| `registrationNumber` | Required | Not empty after trimming                          |
| `name`               | Required | Not empty after trimming                          |
| `gangId`             | Optional | A roofing gang without a van, or `null` (default) |
| `description`        | Optional | Text that is not empty, or `null` (default)       |
| `status`             | Optional | `active` (default) or `inactive`                  |

An update takes the same fields, all optional, at least one. Send `gangId: null` to take the van away from its gang. To move a gang's van, clear the old van first.

## 4. List

| Parameter          | Default     | Description                                                                   |
| ------------------ | ----------- | ----------------------------------------------------------------------------- |
| `search`           | none        | Case-insensitive part of `name` or `registrationNumber`; do not send it empty |
| `gangId`, `status` | none        | Exact filters, combined                                                       |
| `page`, `limit`    | `1`, `10`   | `limit` at most 100                                                           |
| `sortBy`           | `createdAt` | `createdAt`, `name`, `registrationNumber`, `status`                           |
| `sortOrder`        | `desc`      | `asc` or `desc`                                                               |

## 5. Example

Create request:

```json
{
  "registrationNumber": "AB12 CDE",
  "name": "Van 1",
  "gangId": "6755e5a6e4b0a1b2c3d4e930"
}
```

## 6. Errors

| Status | Message                                                                                     | When                                                                                                                                                                                                              |
| ------ | ------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `400`  | `Validation failed`                                                                         | `Registration number is required`, `Name is required`, `Name cannot be empty`, `Description cannot be empty`, `Invalid gang ID format`, `At least one field must be provided for update`, `Invalid van ID format` |
| `400`  | `A van with this registration number already exists`                                        | Create, update                                                                                                                                                                                                    |
| `400`  | `A van with this name already exists`                                                       | Create, update                                                                                                                                                                                                    |
| `400`  | `A van can only be assigned to a roofing gang`                                              | Create, update                                                                                                                                                                                                    |
| `400`  | `This gang already has the van <name>. Remove it from that van first`                       | Create, update                                                                                                                                                                                                    |
| `404`  | `Gang not found`                                                                            | Create, update                                                                                                                                                                                                    |
| `404`  | `Van not found`                                                                             | Details, update, delete                                                                                                                                                                                           |
| `400`  | `The van <name> cannot be deleted because it has stock history. Set it to inactive instead` | Delete                                                                                                                                                                                                            |

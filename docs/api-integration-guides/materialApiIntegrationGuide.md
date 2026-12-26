# Material API Integration Guide

Materials are the single things used on jobs, for example 50mm clout nails. Each belongs to one material category. Base path: `/api/v1/materials`. Types are in [`materialResponseType.ts`](../../src/response-types/materialResponseType.ts).

## 1. General Rules

- Every response is `{ status, message, data }`.
- Signed in, with the `accessToken` cookie (send credentials). **Every material API is for administrators only.** Every other role gets `403`. `401` and `403` messages are in the [Auth guide](./authApiIntegrationGuide.md), as are the origin check and rate limit.
- An invalid or unknown field or parameter returns `400 Validation failed` with `data.errors[{ field, message }]`.
- `title` is unique within a category, ignoring capitals.
- Requests send `categoryId`; responses return the category itself in `categoryDetails`.
- A material has no quantity. It has the price of one `unit`: send `price` in pounds (e.g. `5.99`), responses return `priceInPence` (`599`). It is `null` on a material saved before prices existed, until one is sent in an update.

## 2. Endpoints

| Method   | Endpoint                | Success                                                                     |
| -------- | ----------------------- | --------------------------------------------------------------------------- |
| `POST`   | `/api/v1/materials`     | `201 Material created successfully`, `data.material`                        |
| `GET`    | `/api/v1/materials`     | `200 Materials retrieved successfully`, `data.materials`, `data.pagination` |
| `GET`    | `/api/v1/materials/:id` | `200 Material retrieved successfully`, `data.material`                      |
| `PATCH`  | `/api/v1/materials/:id` | `200 Material updated successfully`, `data.material`                        |
| `DELETE` | `/api/v1/materials/:id` | `200 Material deleted successfully`, `data: null`                           |

## 3. Create and Update

| Field         | Create   | Rules                                          |
| ------------- | -------- | ---------------------------------------------- |
| `categoryId`  | Required | An existing material category id               |
| `title`       | Required | Not empty after trimming                       |
| `unit`        | Required | `each`, `metre`, `kg`, `roll`, `pack` or `box` |
| `price`       | Required | Pounds, above 0, at most 2 decimal places      |
| `description` | Optional | Text that is not empty, or `null` (default)    |
| `status`      | Optional | `active` (default) or `inactive`               |

An update takes the same fields, all optional, at least one. Send `description: null` to clear it.

## 4. List

| Parameter                      | Default     | Description                                                             |
| ------------------------------ | ----------- | ----------------------------------------------------------------------- |
| `search`                       | none        | Case-insensitive part of `title` or `description`; do not send it empty |
| `categoryId`, `unit`, `status` | none        | Exact filters, combined                                                 |
| `page`, `limit`                | `1`, `10`   | `limit` at most 100                                                     |
| `sortBy`                       | `createdAt` | `createdAt`, `title`, `status`                                          |
| `sortOrder`                    | `desc`      | `asc` or `desc`                                                         |

## 5. Example

Create request:

```json
{
  "categoryId": "6755e5a6e4b0a1b2c3d4e910",
  "title": "50mm clout nails",
  "unit": "kg",
  "price": 3.5
}
```

## 6. Errors

| Status | Message                                                                                  | When                                                                                                                                                                                                                                                                                                                                                                   |
| ------ | ---------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `400`  | `Validation failed`                                                                      | `Title is required`, `Title cannot be empty`, `Description cannot be empty`, `Price must be greater than 0`, `Price is too large`, `Price can have at most 2 decimal places`, `Invalid material category ID format`, `At least one field must be provided for update`, `Invalid material ID format`, and Zod's own message for a missing or unknown `unit` or `status` |
| `400`  | `A material with this title already exists in this category`                             | Create, update                                                                                                                                                                                                                                                                                                                                                         |
| `404`  | `Material category not found`                                                            | Create, update                                                                                                                                                                                                                                                                                                                                                         |
| `404`  | `Material not found`                                                                     | Details, update, delete                                                                                                                                                                                                                                                                                                                                                |
| `400`  | `<title> cannot be deleted because it has van stock history. Set it to inactive instead` | Delete                                                                                                                                                                                                                                                                                                                                                                 |
| `400`  | `The unit of <title> cannot be changed because van stock has been recorded for it`       | Update                                                                                                                                                                                                                                                                                                                                                                 |

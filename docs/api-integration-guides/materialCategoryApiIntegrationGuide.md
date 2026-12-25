# Material category API Integration Guide

Material categories are the kinds of material the company uses, for example Fixings or Timber. Base path: `/api/v1/material-categories`. Types are in [`materialCategoryResponseType.ts`](../../src/response-types/materialCategoryResponseType.ts).

## 1. General Rules

- Every response is `{ status, message, data }`.
- Signed in, with the `accessToken` cookie (send credentials). **Every material category API is for administrators only.** Every other role gets `403`. `401` and `403` messages are in the [Auth guide](./authApiIntegrationGuide.md), as are the origin check and rate limit.
- An invalid or unknown field or parameter returns `400 Validation failed` with `data.errors[{ field, message }]`.
- `title` is unique, ignoring capitals.
- Show `status=active` categories when a user picks one.

## 2. Endpoints

| Method   | Endpoint                          | Success                                                                                        |
| -------- | --------------------------------- | ---------------------------------------------------------------------------------------------- |
| `POST`   | `/api/v1/material-categories`     | `201 Material category created successfully`, `data.materialCategory`                          |
| `GET`    | `/api/v1/material-categories`     | `200 Material categories retrieved successfully`, `data.materialCategories`, `data.pagination` |
| `GET`    | `/api/v1/material-categories/:id` | `200 Material category retrieved successfully`, `data.materialCategory`                        |
| `PATCH`  | `/api/v1/material-categories/:id` | `200 Material category updated successfully`, `data.materialCategory`                          |
| `DELETE` | `/api/v1/material-categories/:id` | `200 Material category deleted successfully`, `data: null`                                     |

## 3. Create and Update

| Field         | Create   | Rules                                       |
| ------------- | -------- | ------------------------------------------- |
| `title`       | Required | Not empty after trimming                    |
| `description` | Optional | Text that is not empty, or `null` (default) |
| `status`      | Optional | `active` (default) or `inactive`            |

An update takes the same fields, all optional, at least one. Send `description: null` to clear it.

## 4. List

| Parameter       | Default     | Description                                                             |
| --------------- | ----------- | ----------------------------------------------------------------------- |
| `search`        | none        | Case-insensitive part of `title` or `description`; do not send it empty |
| `status`        | none        | Exact filters, combined                                                 |
| `page`, `limit` | `1`, `10`   | `limit` at most 100                                                     |
| `sortBy`        | `createdAt` | `createdAt`, `title`, `status`                                          |
| `sortOrder`     | `desc`      | `asc` or `desc`                                                         |

For a dropdown: `?status=active&sortBy=title&sortOrder=asc&limit=100`.

## 5. Example

```json
{
  "_id": "6755e5a6e4b0a1b2c3d4e910",
  "title": "Fixings",
  "description": "Nails, screws and clips",
  "status": "active",
  "createdAt": "2026-12-25T10:00:00.000Z",
  "updatedAt": "2026-12-25T10:00:00.000Z"
}
```

## 6. Errors

| Status | Message                                                                                                                                                            | When                                                                                                                                                                 |
| ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `400`  | `Validation failed`                                                                                                                                                | `Title is required`, `Title cannot be empty`, `Description cannot be empty`, `At least one field must be provided for update`, `Invalid material category ID format` |
| `400`  | `A material category with this title already exists`                                                                                                               | Create, update                                                                                                                                                       |
| `404`  | `Material category not found`                                                                                                                                      | Details, update, delete                                                                                                                                              |
| `400`  | `<title> cannot be deleted because it is used by <n> material(s) and <n> supplier(s). Set the category to inactive instead`, with `data: { materials, suppliers }` | Delete, while the category is used                                                                                                                                   |

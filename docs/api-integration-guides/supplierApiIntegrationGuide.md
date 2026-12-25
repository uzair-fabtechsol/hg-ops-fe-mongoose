# Supplier API Integration Guide

Suppliers are the businesses the company buys material from. Base path: `/api/v1/suppliers`. Types are in [`supplierResponseType.ts`](../../src/response-types/supplierResponseType.ts).

## 1. General Rules

- Every response is `{ status, message, data }`.
- Signed in, with the `accessToken` cookie (send credentials). **Every supplier API is for administrators only.** Every other role gets `403`. `401` and `403` messages are in the [Auth guide](./authApiIntegrationGuide.md), as are the origin check and rate limit.
- An invalid or unknown field or parameter returns `400 Validation failed` with `data.errors[{ field, message }]`.
- `name` is unique, ignoring capitals.
- Requests send `categoryIds`; responses return the categories themselves in `categoryDetails`.

## 2. Endpoints

| Method   | Endpoint                | Success                                                                     |
| -------- | ----------------------- | --------------------------------------------------------------------------- |
| `POST`   | `/api/v1/suppliers`     | `201 Supplier created successfully`, `data.supplier`                        |
| `GET`    | `/api/v1/suppliers`     | `200 Suppliers retrieved successfully`, `data.suppliers`, `data.pagination` |
| `GET`    | `/api/v1/suppliers/:id` | `200 Supplier retrieved successfully`, `data.supplier`                      |
| `PATCH`  | `/api/v1/suppliers/:id` | `200 Supplier updated successfully`, `data.supplier`                        |
| `DELETE` | `/api/v1/suppliers/:id` | `200 Supplier deleted successfully`, `data: null`                           |

## 3. Create and Update

| Field             | Create   | Rules                                                     |
| ----------------- | -------- | --------------------------------------------------------- |
| `name`            | Required | Not empty after trimming                                  |
| `categoryIds`     | Required | At least one existing material category id, no duplicates |
| `contactName`     | Optional | Text that is not empty, or `null` (default)               |
| `phone`           | Optional | Text that is not empty, or `null` (default)               |
| `email`           | Optional | A valid email, saved in lowercase, or `null` (default)    |
| `fullAddress`     | Optional | Text that is not empty, or `null` (default)               |
| `vatNumber`       | Optional | Text that is not empty, or `null` (default)               |
| `paymentTermDays` | Optional | Whole number from 0 to 365, or `null` (default)           |
| `description`     | Optional | Text that is not empty, or `null` (default)               |
| `status`          | Optional | `active` (default) or `inactive`                          |

An update takes the same fields, all optional, at least one. Send `null` to clear an optional field. `categoryIds` replaces the whole list.

## 4. List

| Parameter       | Default     | Description                                                                     |
| --------------- | ----------- | ------------------------------------------------------------------------------- |
| `search`        | none        | Case-insensitive part of `name`, `contactName` or `email`; do not send it empty |
| `status`        | none        | `active` or `inactive`                                                          |
| `categoryId`    | none        | Suppliers of this category                                                      |
| `page`, `limit` | `1`, `10`   | `limit` at most 100                                                             |
| `sortBy`        | `createdAt` | `createdAt`, `name`, `status`                                                   |
| `sortOrder`     | `desc`      | `asc` or `desc`                                                                 |

## 5. Examples

Create request:

```json
{
  "name": "ABC Roofing Supplies",
  "contactName": "John Smith",
  "phone": "+44 20 7946 0000",
  "email": "sales@abcroofing.example",
  "fullAddress": "12 Example Road, London, E1 1AA",
  "vatNumber": "GB123456789",
  "categoryIds": ["6755e5a6e4b0a1b2c3d4e910"],
  "paymentTermDays": 30
}
```

`data.supplier`:

```json
{
  "_id": "6755e5a6e4b0a1b2c3d4e920",
  "name": "ABC Roofing Supplies",
  "contactName": "John Smith",
  "phone": "+44 20 7946 0000",
  "email": "sales@abcroofing.example",
  "fullAddress": "12 Example Road, London, E1 1AA",
  "vatNumber": "GB123456789",
  "categoryDetails": [
    {
      "_id": "6755e5a6e4b0a1b2c3d4e910",
      "title": "Fixings",
      "description": null,
      "status": "active",
      "createdAt": "2026-12-25T10:00:00.000Z",
      "updatedAt": "2026-12-25T10:00:00.000Z"
    }
  ],
  "paymentTermDays": 30,
  "description": null,
  "status": "active",
  "createdAt": "2026-12-25T10:00:00.000Z",
  "updatedAt": "2026-12-25T10:00:00.000Z"
}
```

## 6. Errors

| Status | Message                                                                                                                                         | When                    |
| ------ | ----------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------- |
| `400`  | `Validation failed`                                                                                                                             | Messages below          |
| `400`  | `A supplier with this name already exists`                                                                                                      | Create, update          |
| `404`  | `One or more of the selected material categories were not found. Refresh the category list and select them again`, with `data: { categoryIds }` | Create, update          |
| `404`  | `Supplier not found`                                                                                                                            | Details, update, delete |

Validation messages: `Name is required`, `Name cannot be empty`, `Contact name cannot be empty`, `Phone cannot be empty`, `Please provide a valid email address`, `Full address cannot be empty`, `VAT number cannot be empty`, `At least one material category is required`, `Duplicate material category IDs are not allowed`, `Invalid material category ID format`, `Payment term must be a whole number of days`, `Payment term cannot be negative`, `Payment term is too long`, `Description cannot be empty`, `At least one field must be provided for update`, `Invalid supplier ID format`.

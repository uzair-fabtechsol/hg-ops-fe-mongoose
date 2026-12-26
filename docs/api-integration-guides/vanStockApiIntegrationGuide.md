# Van Stock API Integration Guide

How much of each material every van holds. Base path: `/api/v1/van-stocks`. Types are in [`vanStockResponseType.ts`](../../src/response-types/vanStockResponseType.ts). The history of changes is in the [Stock Movement guide](./stockMovementApiIntegrationGuide.md).

## 1. General Rules

- Every response is `{ status, message, data }`.
- Signed in, with the `accessToken` cookie (send credentials). **Every van stock API is for administrators only.** Every other role gets `403`. `401` and `403` messages are in the [Auth guide](./authApiIntegrationGuide.md), as are the origin check and rate limit.
- An invalid or unknown field or parameter returns `400 Validation failed` with `data.errors[{ field, message }]`.
- There is one record per material per van. It appears on the first restock or correction.
- Quantities are in the material's `unit`, with at most 3 decimal places.
- A count is changed only by restocking or correcting it. There is no delete; correct the count to `0` instead.
- Requests send `vanId` and `materialId`; responses return `vanDetails` and `materialDetails`.

## 2. Endpoints

| Method | Endpoint                     | Success                                                                     |
| ------ | ---------------------------- | --------------------------------------------------------------------------- |
| `GET`  | `/api/v1/van-stocks`         | `200 Van stock retrieved successfully`, `data.vanStocks`, `data.pagination` |
| `POST` | `/api/v1/van-stocks/restock` | `200 Van restocked successfully`, `data.vanStock`                           |
| `POST` | `/api/v1/van-stocks/correct` | `200 Van stock corrected successfully`, `data.vanStock`                     |

## 3. Restock and Correct

| Field        | Restock                        | Correct                                |
| ------------ | ------------------------------ | -------------------------------------- |
| `vanId`      | Required                       | Required                               |
| `materialId` | Required                       | Required                               |
| `quantity`   | Required, above 0: **added**   | Required, 0 or more: **the new count** |
| `note`       | Optional, not empty, or `null` | Required: why the count was wrong      |

## 4. List

| Parameter             | Default     | Description                                                         |
| --------------------- | ----------- | ------------------------------------------------------------------- |
| `vanId`, `materialId` | none        | Exact filters, combined. Send `vanId` for one van's stock           |
| `search`              | none        | Case-insensitive part of the material's title; do not send it empty |
| `page`, `limit`       | `1`, `10`   | `limit` at most 100                                                 |
| `sortBy`              | `createdAt` | `createdAt`, `updatedAt`, `quantity`                                |
| `sortOrder`           | `desc`      | `asc` or `desc`                                                     |

## 5. Example

Restock request:

```json
{
  "vanId": "6755e5a6e4b0a1b2c3d4e940",
  "materialId": "6755e5a6e4b0a1b2c3d4e950",
  "quantity": 25
}
```

## 6. Errors

| Status | Message                                                          | When                                                                                                                                                                                                                                                                                                                   |
| ------ | ---------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `400`  | `Validation failed`                                              | `Quantity must be greater than 0`, `Quantity cannot be negative`, `Quantity is too large`, `Quantity can have at most 3 decimal places`, `Note cannot be empty`, `A note is required for a correction`, `Invalid van ID format`, `Invalid material ID format`, and Zod's own message for a missing or wrong `quantity` |
| `404`  | `Van not found`                                                  | Restock, correct                                                                                                                                                                                                                                                                                                       |
| `404`  | `Material not found`                                             | Restock, correct                                                                                                                                                                                                                                                                                                       |
| `409`  | `The van stock was changed by another request. Please try again` | Restock, correct                                                                                                                                                                                                                                                                                                       |

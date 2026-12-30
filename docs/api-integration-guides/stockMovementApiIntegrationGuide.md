# Stock Movement API Integration Guide

The history of every change to van stock. Base path: `/api/v1/stock-movements`. Types are in [`stockMovementResponseType.ts`](../../src/response-types/stockMovementResponseType.ts). Changes are made through the [Van Stock APIs](./vanStockApiIntegrationGuide.md).

## 1. General Rules

- Every response is `{ status, message, data }`.
- Signed in, with the `accessToken` cookie (send credentials). **Administrators only.** Every other role gets `403`. `401` and `403` messages are in the [Auth guide](./authApiIntegrationGuide.md).
- A movement is never edited or deleted.
- `quantity` is the change (positive added, negative taken) and `quantityAfter` the count that resulted.
- A `used` movement is positive when the gang leader lowered or removed a material of a visit, so it went back to the van. The sum of a visit's `used` movements is what it used.
- `type` is `restock`, `correction` or `used`. A `used` movement has `jobDetails` and `jobVisitDetails`; they are `null` for the others.

## 2. Endpoints

| Method | Endpoint                  | Success                                                                                |
| ------ | ------------------------- | -------------------------------------------------------------------------------------- |
| `GET`  | `/api/v1/stock-movements` | `200 Stock movements retrieved successfully`, `data.stockMovements`, `data.pagination` |

## 3. List

| Parameter                     | Default     | Description             |
| ----------------------------- | ----------- | ----------------------- |
| `vanId`, `materialId`, `type` | none        | Exact filters, combined |
| `page`, `limit`               | `1`, `10`   | `limit` at most 100     |
| `sortBy`                      | `createdAt` | `createdAt`             |
| `sortOrder`                   | `desc`      | `asc` or `desc`         |

## 4. Errors

| Status | Message             | When                                                                                            |
| ------ | ------------------- | ----------------------------------------------------------------------------------------------- |
| `400`  | `Validation failed` | `Invalid van ID format`, `Invalid material ID format`, and Zod's own message for a wrong `type` |

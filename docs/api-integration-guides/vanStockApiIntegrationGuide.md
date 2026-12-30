# Van Stock API Integration Guide

How much of each material every van holds. Base path: `/api/v1/van-stocks`. Types are in [`vanStockResponseType.ts`](../../src/response-types/vanStockResponseType.ts). The history of changes is in the [Stock Movement guide](./stockMovementApiIntegrationGuide.md).

## 1. General Rules

- Every response is `{ status, message, data }`.
- Signed in, with the `accessToken` cookie (send credentials). Restock and correct are for administrators only. Recording usage is for a `roofingOperative` who leads the visit's gang today. The list is for administrators and for a `roofingOperative` who leads a gang today. Every other role gets `403`. `401` and `403` messages are in the [Auth guide](./authApiIntegrationGuide.md), as are the origin check and rate limit.
- A gang leader is the regular leader, or the person covering the leader while the cover lasts, of an active roofing gang. They see only their gang's van: leave `vanId` out to get it. A leader whose gang has no van gets an empty list.
- An invalid or unknown field or parameter returns `400 Validation failed` with `data.errors[{ field, message }]`.
- There is one record per material per van. It appears on the first restock or correction.
- Quantities are in the material's `unit`, with at most 3 decimal places.
- A count is changed only by restocking, correcting or recording usage. There is no delete; correct the count to `0` instead.
- Requests send `vanId` and `materialId`; responses return `vanDetails` and `materialDetails`.

## 2. Endpoints

| Method | Endpoint                     | Success                                                                     |
| ------ | ---------------------------- | --------------------------------------------------------------------------- |
| `GET`  | `/api/v1/van-stocks`         | `200 Van stock retrieved successfully`, `data.vanStocks`, `data.pagination` |
| `POST` | `/api/v1/van-stocks/restock` | `200 Van restocked successfully`, `data.vanStock`                           |
| `POST` | `/api/v1/van-stocks/correct` | `200 Van stock corrected successfully`, `data.vanStock`                     |
| `POST` | `/api/v1/van-stocks/use`     | `200 Material usage recorded successfully`, `data.vanStocks`                |

## 3. Restock and Correct

| Field        | Restock                        | Correct                                |
| ------------ | ------------------------------ | -------------------------------------- |
| `vanId`      | Required                       | Required                               |
| `materialId` | Required                       | Required                               |
| `quantity`   | Required, above 0: **added**   | Required, 0 or more: **the new count** |
| `note`       | Optional, not empty, or `null` | Required: why the count was wrong      |

## Record Usage

The gang leader sends what was used on a visit, and can change it until the visit is completed. Each amount is taken from the van.

```json
{
  "vanId": "6755e5a6e4b0a1b2c3d4e940",
  "jobVisitId": "6755e5a6e4b0a1b2c3d4e960",
  "materials": [{ "materialId": "6755e5a6e4b0a1b2c3d4e950", "amountUsed": 10 }]
}
```

- The visit must be `ongoing` and the van must be the one of the visit's gang.
- At most 100 materials, each listed once; `amountUsed` above 0. `note` is optional and is saved on the stock movements of this request.
- **Every request sends the whole list as it should now be**, not only what was added. A material left out is removed from the visit and goes back to the van. To change the list, fill the form from the visit's `materialsUsed`, edit it and send it all.
- Only the difference moves: 5 changed to 8 takes 3 more from the van, 5 changed to 2 puts 3 back. Sending the same list again changes nothing.
- `materials: []` removes every material. It is refused while the visit has none.
- All materials are saved together, or none are.
- Using more than the van holds is allowed: the count goes negative.
- Once the visit is completed the material can no longer be changed. An administrator can still correct the van count, which does not change the visit.
- A material already on the visit keeps the title, unit, price, van, `recordedByUserDetails` and `recordedAt` of the first time it was recorded. The visit history shows who changed an amount.
- Each material is also copied onto the visit as `materialsUsed` (see the [Job Visit guide](./jobVisitApiIntegrationGuide.md)).
- The server also saves the cost of the material on the visit (`totalMaterialCostInPence`). Nothing extra is sent, and this response has no prices.
- `data.vanStocks` holds the materials sent and the materials removed.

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

| Status | Message                                                                                                                                     | When                                                                                                                                                                                                                                                                                                                   |
| ------ | ------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `400`  | `Validation failed`                                                                                                                         | `Quantity must be greater than 0`, `Quantity cannot be negative`, `Quantity is too large`, `Quantity can have at most 3 decimal places`, `Note cannot be empty`, `A note is required for a correction`, `Invalid van ID format`, `Invalid material ID format`, and Zod's own message for a missing or wrong `quantity` |
| `403`  | `Only the leader of a gang can view its van stock`                                                                                          | List, roofing operative                                                                                                                                                                                                                                                                                                |
| `403`  | `You can only view the stock of your own gang's van`                                                                                        | List, roofing operative                                                                                                                                                                                                                                                                                                |
| `404`  | `Van not found`                                                                                                                             | Restock, correct                                                                                                                                                                                                                                                                                                       |
| `404`  | `Material not found`                                                                                                                        | Restock, correct                                                                                                                                                                                                                                                                                                       |
| `409`  | `The van stock was changed by another request. Please try again`                                                                            | Restock, correct                                                                                                                                                                                                                                                                                                       |
| `403`  | `Only the leader of this visit's gang can record the material used`                                                                         | Record usage                                                                                                                                                                                                                                                                                                           |
| `400`  | `Material can only be recorded while the visit is ongoing`                                                                                  | Record usage                                                                                                                                                                                                                                                                                                           |
| `400`  | `This visit is blocked because a critical safety question was answered no. Contact the planner to remove the block`                         | The visit is blocked                                                                                                                                                                                                                                                                                                   |
| `400`  | `Submit the arrival at the field first. Work on a visit can only be recorded after the gang has arrived`                                    | Record usage                                                                                                                                                                                                                                                                                                           |
| `400`  | `Answer every safety question first. Notes, photos, SOR quantities, material and the summary can only be recorded after that`               | Record usage                                                                                                                                                                                                                                                                                                           |
| `400`  | `Add at least one before photo first. After photos, leader notes, SOR quantities, material and the summary can only be recorded after that` | Record usage                                                                                                                                                                                                                                                                                                           |
| `400`  | `At least one material is required`                                                                                                         | Record usage: empty list, no material                                                                                                                                                                                                                                                                                  |
| `409`  | `The job visit was changed by another request. Please try again`                                                                            | Record usage                                                                                                                                                                                                                                                                                                           |
| `400`  | `This van is not assigned to the gang of this visit`                                                                                        | Record usage                                                                                                                                                                                                                                                                                                           |
| `404`  | `Van not found`                                                                                                                             | Record usage                                                                                                                                                                                                                                                                                                           |
| `404`  | `The selected job visit was not found. Refresh the visit list and select it again`                                                          | Record usage                                                                                                                                                                                                                                                                                                           |
| `404`  | `One or more of the selected materials were not found. Refresh the material list and select them again`, with `data: { materialIds }`       | Record usage                                                                                                                                                                                                                                                                                                           |
| `409`  | `The van stock was changed by another request. Please try again`                                                                            | Record usage                                                                                                                                                                                                                                                                                                           |
| `400`  | `Validation failed`                                                                                                                         | Record usage: `Invalid job visit ID format`, `Too many materials in one request`, `Each material can be listed only once`                                                                                                                                                                                              |

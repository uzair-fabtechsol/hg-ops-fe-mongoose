# Job Visit API Integration Guide

A job visit is one trip by a gang to a job's address. A job can have several visits. The planner creates, lists, changes and deletes planned visits here; the gang's own steps (start, end, outcome, SOR quantities) come with later APIs. Base path: `/api/v1/job-visits`. Types are in [`jobVisitResponseType.ts`](../../src/response-types/jobVisitResponseType.ts).

## 1. General Rules

- Every response is `{ status, message, data }`.
- **Signed in, roofing planners only**, with the `accessToken` cookie (send credentials). Every other role, `administrator` included, gets `403`. `401` and `403` messages are in the [Auth guide](./authApiIntegrationGuide.md), as are the origin check and rate limit.
- An invalid or unknown field or parameter returns `400 Validation failed` with `data.errors[{ field, message }]`. `status`, `visitNumber` and `gangId` are not fields you can send: a new visit is always `planned`, the server sets the number, and the visit uses the job's gang.
- **Looked-up records.** A visit carries `jobDetails` and `gangDetails` instead of `jobId` and `gangId`. The ids are `jobDetails._id` and `gangDetails._id`.
- **Audit log.** Every successful create, update and delete is recorded on the server (area `jobVisits`). This changes no request or response.

## 2. Endpoints

| Method   | Endpoint                 | Success                                                                      |
| -------- | ------------------------ | ---------------------------------------------------------------------------- |
| `POST`   | `/api/v1/job-visits`     | `201 Job visit created successfully`, `data.jobVisit`                        |
| `GET`    | `/api/v1/job-visits`     | `200 Job visits retrieved successfully`, `data.jobVisits`, `data.pagination` |
| `GET`    | `/api/v1/job-visits/:id` | `200 Job visit retrieved successfully`, `data.jobVisit`                      |
| `PATCH`  | `/api/v1/job-visits/:id` | `200 Job visit updated successfully`, `data.jobVisit`                        |
| `DELETE` | `/api/v1/job-visits/:id` | `200 Job visit deleted successfully`, `data: null`                           |

## 3. Create

| Field       | Type                                   | Required |
| ----------- | -------------------------------------- | -------- |
| `jobId`     | a job that is allocated to a gang      | Yes      |
| `visitDate` | `YYYY-MM-DD` or `YYYY-MM-DDTHH:mm:ssZ` | Yes      |
| `notes`     | `string`, not empty                    | No       |

```json
{
  "jobId": "6755e5a6e4b0a1b2c3d4e500",
  "visitDate": "2026-12-21",
  "notes": "Ring the tenant before arriving"
}
```

- **`visitDate`** is a day (`2026-12-21`, taken as 00:00 UTC) or a day and time (`2026-12-21T08:30:00Z`; an offset such as `+01:00` is accepted). It is returned as an ISO 8601 date-time string.
- **The gang** is the job's gang, copied onto the visit when it is created. Moving the job to another gang later does not change an existing visit.
- **`visitNumber`** is the order of this visit among the gang's visits of the same UTC day: 1, 2, 3 and so on, across all of that gang's jobs. Cancelled visits keep their number.
- **Dates.**
  - A visit of a **Connect** job must fall on or between the start and end day of its contract.
  - A visit of any job must be on or before the job's due date: the client due date, or the planned due date when there is no client due date. A job with neither has no limit.
  - Days are compared in UTC, so a visit on the due date or on the contract's end day is allowed.

`data.jobVisit` of the `201`:

| Field         | Type             | Notes                                                               |
| ------------- | ---------------- | ------------------------------------------------------------------- |
| `_id`         | `string`         |                                                                     |
| `visitDate`   | `string`         | ISO 8601 date-time                                                  |
| `visitNumber` | `number`         | Set by the server                                                   |
| `notes`       | `string \| null` |                                                                     |
| `outcome`     | `string \| null` | `null` until the gang ends the visit                                |
| `status`      | `"planned"`      | `"completed"` and `"cancelled"` come later                          |
| `sorLines`    | `array`          | Empty on a new visit                                                |
| `jobDetails`  | `object \| null` | `_id`, `jobType`, `source`, `connectReference`, `address`, `status` |
| `gangDetails` | `object \| null` | `_id`, `gangCode`, `type`, `status`                                 |
| `createdAt`   | `string`         | ISO 8601 date-time                                                  |
| `updatedAt`   | `string`         | ISO 8601 date-time                                                  |

## 4. List

`GET /api/v1/job-visits`. Every query parameter is optional.

| Parameter       | Values                                            | Default     | Notes                                                        |
| --------------- | ------------------------------------------------- | ----------- | ------------------------------------------------------------ |
| `jobId`         | a job id                                          |             | The visits of one job                                        |
| `gangId`        | a gang id                                         |             | The visits of one gang                                       |
| `status`        | `planned`, `completed`, `cancelled`               |             |                                                              |
| `visitDateFrom` | `YYYY-MM-DD`                                      |             | Visits from the start of this day                            |
| `visitDateTo`   | `YYYY-MM-DD`                                      |             | Visits up to the end of this day. Not before `visitDateFrom` |
| `page`          | 1 or more                                         | `1`         |                                                              |
| `limit`         | 1 to 100                                          | `10`        |                                                              |
| `sortBy`        | `createdAt`, `visitDate`, `visitNumber`, `status` | `createdAt` |                                                              |
| `sortOrder`     | `asc`, `desc`                                     | `desc`      |                                                              |

Each item in `data.jobVisits` has the shape in section 3. `data.pagination` is `{ page, limit, totalDocuments, totalPages, hasNextPage, hasPrevPage }`. An unknown parameter returns `400 Validation failed`. The messages are `Invalid job ID format`, `Invalid gang ID format`, `Visit date from must be a date in YYYY-MM-DD format`, `Visit date to must be a date in YYYY-MM-DD format` and `Visit date to cannot be before visit date from`.

## 5. Get One

`GET /api/v1/job-visits/:id` returns `data.jobVisit`, in the shape of section 3.

| Status | Message                                                                            | When                 |
| ------ | ---------------------------------------------------------------------------------- | -------------------- |
| `400`  | `Validation failed`, message `Invalid job visit ID format`                         | `:id` is not an id   |
| `404`  | `The selected job visit was not found. Refresh the visit list and select it again` | No visit has this id |

## 6. Update

`PATCH /api/v1/job-visits/:id` changes a **planned** visit. Send at least one field; only the sent fields change.

| Field       | Type                                   | Notes                                     |
| ----------- | -------------------------------------- | ----------------------------------------- |
| `visitDate` | `YYYY-MM-DD` or `YYYY-MM-DDTHH:mm:ssZ` | The same date rules as create (section 3) |
| `notes`     | `string` or `null`                     | Not empty. `null` clears the notes        |

```json
{ "visitDate": "2026-12-22", "notes": "Gate code 4455" }
```

- The job and the gang cannot be changed here. The visit keeps its gang.
- On the **same day** the visit keeps its `visitNumber`. On **another day** it gets the next number of that day, and the gang's numbers on the old day are left as they are.
- The response is `data.jobVisit`.
- Validation messages: `Send at least one field to update` (an empty body, error `field` is `""`), `Notes cannot be empty`, and the `visitDate` message of section 3.

| Status | Message                                                                              | When                                                    |
| ------ | ------------------------------------------------------------------------------------ | ------------------------------------------------------- |
| `404`  | `The selected job visit was not found. Refresh the visit list and select it again`   | No visit has this id                                    |
| `400`  | `Only planned visits can be changed`                                                 | The visit is `completed` or `cancelled`                 |
| `404`  | `The selected job was not found. Refresh the job list and select it again`           | A new date was sent and the job no longer exists        |
| `404`  | `The selected contract was not found. Refresh the contract list and select it again` | A new date was sent and the contract no longer exists   |
| `400`  | `The visit date must be within the dates of contract <reference> (<start> to <end>)` | A new date outside a Connect job's contract             |
| `400`  | `The visit date cannot be after the due date of the job (<YYYY-MM-DD>)`              | A new date after the job's due date                     |
| `409`  | `The job visit was changed by another request. Please try again`                     | Changed at the same moment: read it again               |
| `409`  | `Another visit was added to this gang's day at the same moment. Please try again`    | The next number of the new day was taken: send it again |

## 7. Delete

`DELETE /api/v1/job-visits/:id` (no body) deletes a **planned** visit. Success is `200 Job visit deleted successfully` with `data: null`. The gang's other visits keep their numbers. If the deleted visit had the highest number of that gang's day, the next visit created that day takes the number again.

| Status | Message                                                                            | When                                      |
| ------ | ---------------------------------------------------------------------------------- | ----------------------------------------- |
| `404`  | `The selected job visit was not found. Refresh the visit list and select it again` | No visit has this id                      |
| `400`  | `Only planned visits can be deleted`                                               | The visit is `completed` or `cancelled`   |
| `409`  | `The job visit was changed by another request. Please try again`                   | Changed at the same moment: read it again |

## 8. Create Errors

| Status | Message                                                                                                     | When                                                   |
| ------ | ----------------------------------------------------------------------------------------------------------- | ------------------------------------------------------ |
| `400`  | `Validation failed`, with `data.errors`                                                                     | A missing, invalid or unknown field                    |
| `404`  | `The selected job was not found. Refresh the job list and select it again`                                  | No job has this id                                     |
| `400`  | `A visit can only be created for a job that is allocated to a gang. Assign a gang to the job first`         | The job is not `allocated`                             |
| `404`  | `The selected contract was not found. Refresh the contract list and select it again`                        | The Connect job's contract no longer exists            |
| `400`  | `The visit date must be within the dates of contract <reference> (<start> to <end>)`                        | A Connect job's visit is outside its contract's dates  |
| `400`  | `The visit date cannot be after the due date of the job (<YYYY-MM-DD>)`                                     | The visit is after the job's due date                  |
| `404`  | `The selected gang was not found. Refresh the gang list and select it again`                                | The job's gang no longer exists                        |
| `400`  | `Gang <gangCode> is inactive and cannot take a visit. Make the gang active or move the job to another gang` | The job's gang is inactive                             |
| `409`  | `Another visit was added to this gang's day at the same moment. Please try again`                           | Two visits took the same number at once: send it again |

The validation messages for `visitDate` are `Visit date must be a date (YYYY-MM-DD) or a date and time (YYYY-MM-DDTHH:mm:ssZ)`, and for the other fields `Invalid job ID format` and `Notes cannot be empty`.

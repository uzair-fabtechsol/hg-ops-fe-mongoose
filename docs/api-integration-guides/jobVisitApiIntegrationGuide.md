# Job Visit API Integration Guide

A job visit is one trip by a gang to a job's address. A job can have several visits. The planner creates, lists, changes and deletes planned visits here; the gang's own steps (start, end, outcome, SOR quantities) come with later APIs. Base path: `/api/v1/job-visits`. Types are in [`jobVisitResponseType.ts`](../../src/response-types/jobVisitResponseType.ts).

## 1. General Rules

- Every response is `{ status, message, data }`.
- **Signed in**, with the `accessToken` cookie (send credentials). Every endpoint is for roofing planners only, except the list (`GET /api/v1/job-visits`) and the details (`GET /api/v1/job-visits/:id`), which roofing operatives can also call, and the timer endpoints (`POST /api/v1/job-visits/:id/timers/:userId/start`, `pause`, `resume` and `stop`, and the same for everyone at once: `POST /api/v1/job-visits/:id/timers/start`, `pause` and `stop`), which only the roofing operative who leads the visit's gang can call. Every other role, `administrator` included, gets `403`. `401` and `403` messages are in the [Auth guide](./authApiIntegrationGuide.md), as are the origin check and rate limit.
- An invalid or unknown field or parameter returns `400 Validation failed` with `data.errors[{ field, message }]`. `status`, `visitNumber` and `gangId` are not fields you can send: a new visit is always `planned`, the server sets the number, and the visit uses the job's gang.
- **Looked-up records.** A visit carries `jobDetails` and `gangDetails` instead of `jobId` and `gangId`. The ids are `jobDetails._id` and `gangDetails._id`.
- **Audit log.** Every successful create, update, delete and timer change is recorded on the server (area `jobVisits`). This changes no request or response.

## 2. Endpoints

| Method   | Endpoint                                       | Success                                                                      |
| -------- | ---------------------------------------------- | ---------------------------------------------------------------------------- |
| `POST`   | `/api/v1/job-visits`                           | `201 Job visit created successfully`, `data.jobVisit`                        |
| `GET`    | `/api/v1/job-visits`                           | `200 Job visits retrieved successfully`, `data.jobVisits`, `data.pagination` |
| `GET`    | `/api/v1/job-visits/:id`                       | `200 Job visit retrieved successfully`, `data.jobVisit`                      |
| `PATCH`  | `/api/v1/job-visits/:id`                       | `200 Job visit updated successfully`, `data.jobVisit`                        |
| `DELETE` | `/api/v1/job-visits/:id`                       | `200 Job visit deleted successfully`, `data: null`                           |
| `POST`   | `/api/v1/job-visits/:id/timers/:userId/start`  | `200 Job visit timer started successfully`, `data.jobVisit`                  |
| `POST`   | `/api/v1/job-visits/:id/timers/:userId/pause`  | `200 Job visit timer paused successfully`, `data.jobVisit`                   |
| `POST`   | `/api/v1/job-visits/:id/timers/:userId/resume` | `200 Job visit timer resumed successfully`, `data.jobVisit`                  |
| `POST`   | `/api/v1/job-visits/:id/timers/:userId/stop`   | `200 Job visit timer stopped successfully`, `data.jobVisit`                  |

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
- **Dates never stop a visit.** The dates of the job and its contract are only information. The server sets `isOutOfRange` to `true` when the visit day is:
  - outside the start and end day of the contract (a **Connect** job), or
  - after the job's due date (the client due date, or the planned due date when there is no client due date; a job with neither is never out of range).
  - Days are compared in UTC, so a visit on the due date or on the contract's end day is in range. `isOutOfRange` is recalculated when the visit date is changed. It is not recalculated when the job's or contract's dates change later.

`data.jobVisit` of the `201`:

| Field            | Type             | Notes                                                               |
| ---------------- | ---------------- | ------------------------------------------------------------------- |
| `_id`            | `string`         |                                                                     |
| `visitDate`      | `string`         | ISO 8601 date-time                                                  |
| `visitNumber`    | `number`         | Set by the server                                                   |
| `isOutOfRange`   | `boolean`        | `true` when outside the contract dates or after the due date        |
| `notes`          | `string \| null` |                                                                     |
| `outcome`        | `string \| null` | `null` until the gang ends the visit                                |
| `status`         | `"planned"`      | `"completed"` and `"cancelled"` come later                          |
| `visitTimeSheet` | `array`          | One entry per person with their own timer. Empty on a new visit     |
| `sorLines`       | `array`          | Empty on a new visit                                                |
| `jobDetails`     | `object \| null` | `_id`, `jobType`, `source`, `connectReference`, `address`, `status` |
| `gangDetails`    | `object \| null` | `_id`, `gangCode`, `type`, `status`                                 |
| `createdAt`      | `string`         | ISO 8601 date-time                                                  |
| `updatedAt`      | `string`         | ISO 8601 date-time                                                  |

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

| Status | Message                                                                            | When                                                    |
| ------ | ---------------------------------------------------------------------------------- | ------------------------------------------------------- |
| `404`  | `The selected job visit was not found. Refresh the visit list and select it again` | No visit has this id                                    |
| `400`  | `Only planned visits can be changed`                                               | The visit is `completed` or `cancelled`                 |
| `404`  | `The selected job was not found. Refresh the job list and select it again`         | A new date was sent and the job no longer exists        |
| `409`  | `The job visit was changed by another request. Please try again`                   | Changed at the same moment: read it again               |
| `409`  | `Another visit was added to this gang's day at the same moment. Please try again`  | The next number of the new day was taken: send it again |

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
| `404`  | `The selected gang was not found. Refresh the gang list and select it again`                                | The job's gang no longer exists                        |
| `400`  | `Gang <gangCode> is inactive and cannot take a visit. Make the gang active or move the job to another gang` | The job's gang is inactive                             |
| `409`  | `Another visit was added to this gang's day at the same moment. Please try again`                           | Two visits took the same number at once: send it again |

The validation messages for `visitDate` are `Visit date must be a date (YYYY-MM-DD) or a date and time (YYYY-MM-DDTHH:mm:ssZ)`, and for the other fields `Invalid job ID format` and `Notes cannot be empty`.

## 9. Start a Member's Timer

`POST /api/v1/job-visits/:id/timers/:userId/start` starts the timer of one person on a visit. It takes no body. Send it once for each person: the leader starts the timer of each member, and of themselves.

Only a roofing operative who leads the visit's gang today can call it: the regular leader, or the person covering the leader while the cover lasts. Roofing planners and every other role get `403`. `:userId` must be someone working with the gang today: a member who is present, or the person covering a member while the cover lasts. A member who is covered or uncovered cannot have a timer, their cover can.

Success is `200 Job visit timer started successfully`. `data.jobVisit` has the shape in section 3, and the person now has an entry in `visitTimeSheet`:

```json
{
  "userId": "6755e5a6e4b0a1b2c3d4e910",
  "startedAt": "2026-12-22T08:02:11.000Z",
  "endedAt": null,
  "events": [
    {
      "type": "start",
      "occurredAt": "2026-12-22T08:02:11.000Z",
      "recordedAt": "2026-12-22T08:02:11.000Z",
      "byUserId": "6755e5a6e4b0a1b2c3d4e911",
      "reason": null
    }
  ]
}
```

The time is the server's time when the request arrives, and it cannot be changed afterwards. The timer of one person starts once on a visit. The visit must still be `planned`.

| Status | Message                                                                                         | When                                                          |
| ------ | ----------------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| `400`  | `Validation failed`, with `data.errors`                                                         | `id` or `userId` is not a valid id (`Invalid user ID format`) |
| `403`  | `Only the leader of this gang can change the timers of its visits`                              | The signed-in operative does not lead the visit's gang        |
| `404`  | `The selected job visit was not found. Refresh the visit list and select it again`              | No visit has this id                                          |
| `404`  | `The selected gang was not found. Refresh the gang list and select it again`                    | The visit's gang no longer exists                             |
| `400`  | `Timers can only be changed on a planned visit`                                                 | The visit is completed or cancelled                           |
| `400`  | `This person is not working with this gang today. Only the people on the gang can have a timer` | `userId` is not present or covering on the gang today         |
| `404`  | `The selected user was not found. Refresh the user list and select it again`                    | No user has this id                                           |
| `400`  | `The timer of <name> was already started on this visit`                                         | The person already has a timer on this visit                  |
| `409`  | `The job visit was changed by another request. Please try again`                                | Changed at the same moment: read it again                     |

## 10. Pause, Resume and Stop a Member's Timer

These three endpoints change the timer that section 9 started. They have the same access as the start: only the roofing operative who leads the visit's gang can call them, for one person per call, and the visit must still be `planned`. Success is `200` with `data.jobVisit`, in the shape of section 3. Each call adds one event to that person's `events`, with the server's time.

| Endpoint                                            | Body                  | Success                                    | Event    |
| --------------------------------------------------- | --------------------- | ------------------------------------------ | -------- |
| `POST /api/v1/job-visits/:id/timers/:userId/pause`  | `{ "reason": "..." }` | `200 Job visit timer paused successfully`  | `pause`  |
| `POST /api/v1/job-visits/:id/timers/:userId/resume` | none                  | `200 Job visit timer resumed successfully` | `resume` |
| `POST /api/v1/job-visits/:id/timers/:userId/stop`   | none                  | `200 Job visit timer stopped successfully` | `end`    |

- **Pause:** `reason` is required, a string that is not empty. A running timer can be paused as many times as needed, each pause needing a resume before the next one.
- **Resume:** only a paused timer can resume.
- **Stop:** a running or a paused timer can be stopped. It sets `endedAt` to the time of the stop. A timer stops only once, and it cannot be started, paused or resumed after that.
- **Start:** a timer starts only once (section 9).

On-site time is the time from a `start` or `resume` event to the next `pause` or `end`. It is not stored: work it out from `events`.

| Status | Message                                                                            | When                                                              |
| ------ | ---------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| `400`  | `Validation failed`, with `data.errors`                                            | An invalid id, or a pause without `reason` (`Reason is required`) |
| `403`  | `Only the leader of this gang can change the timers of its visits`                 | The signed-in operative does not lead the visit's gang            |
| `404`  | `The selected job visit was not found. Refresh the visit list and select it again` | No visit has this id                                              |
| `404`  | `The selected gang was not found. Refresh the gang list and select it again`       | The visit's gang no longer exists                                 |
| `404`  | `The selected user was not found. Refresh the user list and select it again`       | No user has this id                                               |
| `400`  | `Timers can only be changed on a planned visit`                                    | The visit is completed or cancelled                               |
| `400`  | `The timer of <name> has not been started on this visit`                           | The person has no timer on this visit yet                         |
| `400`  | `The timer of <name> was already stopped on this visit`                            | The timer was stopped                                             |
| `400`  | `The timer of <name> is already paused`                                            | Pause on a paused timer                                           |
| `400`  | `The timer of <name> is not paused`                                                | Resume on a timer that is not paused                              |
| `409`  | `The job visit was changed by another request. Please try again`                   | Changed at the same moment: read it again                         |

## 11. Start, Pause and Stop Everyone's Timer

These three endpoints do for the whole gang what section 9 and 10 do for one person. They have the same access: only the roofing operative who leads the visit's gang can call them, and the visit must still be `planned`. Success is `200` with `data.jobVisit`, in the shape of section 3. Every person changed gets the same event with the same time, in one write, so either all of them change or none does.

| Endpoint                                   | Body                  | Success                                     | Changes                                                                           |
| ------------------------------------------ | --------------------- | ------------------------------------------- | --------------------------------------------------------------------------------- |
| `POST /api/v1/job-visits/:id/timers/start` | none                  | `200 Job visit timers started successfully` | Everyone working with the gang today who has no timer yet                         |
| `POST /api/v1/job-visits/:id/timers/pause` | `{ "reason": "..." }` | `200 Job visit timers paused successfully`  | Every running timer. Paused and stopped timers are left as they are               |
| `POST /api/v1/job-visits/:id/timers/stop`  | none                  | `200 Job visit timers stopped successfully` | Every timer that is not stopped, running or paused. Stopped timers are left as is |

- **Start:** "working with the gang today" is the leader and members who are present, and anyone covering one while the cover lasts. People who already have a timer are skipped, so it can be used after starting one person.
- **Pause:** `reason` is required, a string that is not empty, and is saved on every pause event.
- **Stop:** sets `endedAt` on each timer it stops.
- The people to resume are resumed one at a time (section 10).

| Status | Message                                                                            | When                                                              |
| ------ | ---------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| `400`  | `Validation failed`, with `data.errors`                                            | An invalid id, or a pause without `reason` (`Reason is required`) |
| `403`  | `Only the leader of this gang can change the timers of its visits`                 | The signed-in operative does not lead the visit's gang            |
| `404`  | `The selected job visit was not found. Refresh the visit list and select it again` | No visit has this id                                              |
| `404`  | `The selected gang was not found. Refresh the gang list and select it again`       | The visit's gang no longer exists                                 |
| `400`  | `Timers can only be changed on a planned visit`                                    | The visit is completed or cancelled                               |
| `400`  | `No one is working with this gang today, so there is no timer to start`            | Start, and nobody on the gang is present or covering              |
| `400`  | `Everyone working with this gang today already has a timer on this visit`          | Start, and every person already has a timer                       |
| `400`  | `No timer is running on this visit, so there is nothing to pause`                  | Pause, and no timer is running                                    |
| `400`  | `No timer is running or paused on this visit, so there is nothing to stop`         | Stop, and every timer is stopped or there is none                 |
| `409`  | `The job visit was changed by another request. Please try again`                   | Changed at the same moment: read it again                         |

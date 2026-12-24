# Job API Integration Guide

A job is a piece of roofing or scaffolding work for a client, done by a company, from the Connect platform or a private client. Base path: `/api/v1/jobs`. Types are in [`jobResponseType.ts`](../../src/response-types/jobResponseType.ts).

## 1. General Rules

- Every response is `{ status, message, data }`.
- **Signed in**, with the `accessToken` cookie (send credentials). Every endpoint is for roofing planners only, except the list (`GET /api/v1/jobs`), the details (`GET /api/v1/jobs/:id`), the stats overview (`GET /api/v1/jobs/stats/overview`) and the gang stats overview (`GET /api/v1/jobs/stats/overview/:gangId`), which roofing operatives can also call, and `GET /api/v1/jobs/today`, which is for roofing operatives only. Every other role, `administrator` included, gets `403`. `401` and `403` messages are in the [Auth guide](./authApiIntegrationGuide.md), as are the origin check and rate limit.
- An invalid or unknown field or parameter returns `400 Validation failed` with `data.errors[{ field, message }]`. `status` is not a field you can send: a new job is always `new`.
- **Looked-up records.** A job carries `companyDetails`, `clientDetails`, `contractDetails`, `priorityRuleDetails` and `jobAssignmentDetails` instead of the ids. Request bodies and query parameters still use the ids.
- **History.** Updates, gang assignments, gang moves, unassignments and deletes are recorded in the job's change history, which stays on the server after the job is deleted. Creates, updates, assignments and deletes are also recorded in the audit log (area `jobs`).

## 2. Endpoints

| Method   | Endpoint                              | Success                                                                   |
| -------- | ------------------------------------- | ------------------------------------------------------------------------- |
| `POST`   | `/api/v1/jobs`                        | `201 Job created successfully`, `data.job`                                |
| `GET`    | `/api/v1/jobs`                        | `200 Jobs retrieved successfully`, `data.jobs`, `data.pagination`         |
| `GET`    | `/api/v1/jobs/today`                  | `200 Today's jobs retrieved successfully`, `data.jobs`, `data.pagination` |
| `GET`    | `/api/v1/jobs/:id`                    | `200 Job retrieved successfully`, `data.job`                              |
| `PATCH`  | `/api/v1/jobs/:id`                    | `200 Job updated successfully`, `data.job`                                |
| `DELETE` | `/api/v1/jobs/:id`                    | `200 Job deleted successfully`, `data: null`                              |
| `GET`    | `/api/v1/jobs/stats/overview`         | `200 Job stats retrieved successfully`, the counts in `data`              |
| `GET`    | `/api/v1/jobs/stats/overview/:gangId` | `200 Gang job stats retrieved successfully`, the counts in `data`         |
| `POST`   | `/api/v1/jobs/:id/assignments`        | `201 Job assigned to gang successfully`, `data.job`                       |
| `PATCH`  | `/api/v1/jobs/:id/assignments`        | `200 Job moved to another gang successfully`, `data.job`                  |
| `DELETE` | `/api/v1/jobs/:id/assignments`        | `200 Job unassigned from gang successfully`, `data.job`                   |

## 3. Create

Which fields a job needs depends on its `source`:

| Field              | Type                           | Connect job | Private job |
| ------------------ | ------------------------------ | ----------- | ----------- |
| `title`            | `string`, not empty            | Required    | Required    |
| `jobType`          | `"roofing" \| "scaffolding"`   | Required    | Required    |
| `source`           | `"connect" \| "private"`       | Required    | Required    |
| `connectReference` | `string`, can repeat           | Required    | Not allowed |
| `companyId`        | an active company              | Required    | Required    |
| `clientId`         | an active client of it         | Required    | Required    |
| `contractId`       | an active contract of both     | Required    | Not allowed |
| `address`          | `string`                       | Required    | Required    |
| `location`         | `{ lat: number, lng: number }` | Required    | Required    |
| `priorityRuleId`   | a priority rule                | Required    | Required    |
| `clientDueDate`    | `YYYY-MM-DD`                   | Required    | Optional    |
| `plannedDueDate`   | `YYYY-MM-DD`                   | Optional    | Optional    |
| `fixedPrice`       | pounds, above 0, 2 decimals    | Not allowed | Required    |

`lat` is from -90 to 90 and `lng` from -180 to 180. `fixedPrice` is returned as `fixedPriceInPence`.

```json
{
  "title": "Replace broken roof tiles",
  "jobType": "roofing",
  "source": "private",
  "companyId": "6755e5a6e4b0a1b2c3d4e100",
  "clientId": "6755e5a6e4b0a1b2c3d4ea00",
  "address": "12 Mill Lane, Leeds, LS1 2AB",
  "location": { "lat": 53.8008, "lng": -1.5491 },
  "priorityRuleId": "6755e5a6e4b0a1b2c3d4e900",
  "fixedPrice": 850
}
```

The server gives every new job a unique `code`: `JOB-` and 6 characters from `A`–`Z` and `2`–`9`, without `O` and `I`. It never changes, and sending `code` in a create or update returns `400 Validation failed`. If no free code can be drawn, the create returns `409 A job code could not be generated. Please try again`.

Pick the company first, then offer only its clients (`GET /api/v1/clients?companyId=<id>`) and, for a Connect job, their contracts (`GET /api/v1/contracts?clientId=<id>&companyId=<id>`).

`data.job` of the `201` has the shape in section 5 without `jobChangeHistoryDetails`: a new job has no history yet.

## 4. List

| Parameter                                                                                        | Default     | Description                                                                    |
| ------------------------------------------------------------------------------------------------ | ----------- | ------------------------------------------------------------------------------ |
| `search`                                                                                         | none        | Part of `code`, `title`, `address` or `connectReference`; do not send it empty |
| `jobType`, `source`, `status`, `companyId`, `clientId`, `contractId`, `priorityRuleId`, `gangId` | none        | Exact filters                                                                  |
| `page`, `limit`                                                                                  | `1`, `10`   | `limit` at most 100                                                            |
| `sortBy`                                                                                         | `createdAt` | `createdAt`, `clientDueDate`, `plannedDueDate`, `address`, `status`            |
| `sortOrder`                                                                                      | `desc`      | `asc` or `desc`                                                                |

List items have no `jobChangeHistoryDetails`.

### Today's jobs

`GET /api/v1/jobs/today` is for roofing operatives only. It returns the jobs that have a visit today for the operative's own gang, so the gang is never sent. Every other role, `roofingPlanner` included, gets `403`.

- **Today is the UK day** (`Europe/London`, with summer time), not the UTC day. A visit counts when its `visitDate` is from 00:00 to 23:59:59 UK time today. A visit saved as a date only counts for that UK day.
- A job whose only visits today are `cancelled` is not returned. `planned` and `completed` visits count.
- A job with several visits today is returned once. Each job has the shape in section 5, without `jobChangeHistoryDetails`, newest first.
- Query parameters: `page` (default `1`) and `limit` (default `10`, at most 100). Any other parameter returns `400 Validation failed`.
- Response: `200 Today's jobs retrieved successfully` with `data.jobs` and `data.pagination`; `data.jobs` is empty when the gang has no visit today.

## 5. Response Shape

```json
{
  "_id": "6755e5a6e4b0a1b2c3d4f100",
  "code": "JOB-7KQ2MX",
  "title": "Replace broken roof tiles",
  "jobType": "roofing",
  "source": "private",
  "connectReference": null,
  "address": "12 Mill Lane, Leeds, LS1 2AB",
  "location": { "lat": 53.8008, "lng": -1.5491 },
  "clientDueDate": null,
  "plannedDueDate": null,
  "fixedPriceInPence": 85000,
  "status": "allocated",
  "createdAt": "2026-12-14T10:00:00.000Z",
  "updatedAt": "2026-12-14T11:00:00.000Z",
  "companyDetails": { "_id": "6755e5a6e4b0a1b2c3d4e100", "...": "..." },
  "clientDetails": { "_id": "6755e5a6e4b0a1b2c3d4ea00", "...": "..." },
  "contractDetails": null,
  "priorityRuleDetails": { "_id": "6755e5a6e4b0a1b2c3d4e900", "...": "..." },
  "jobAssignmentDetails": {
    "gangDetails": {
      "_id": "6755e5a6e4b0a1b2c3d4e800",
      "gangCode": "R-01",
      "type": "roofing",
      "status": "active"
    }
  },
  "jobChangeHistoryDetails": [
    {
      "_id": "6755e5a6e4b0a1b2c3d4f300",
      "jobId": "6755e5a6e4b0a1b2c3d4f100",
      "action": "updated",
      "changes": [
        { "field": "status", "fromValue": "new", "toValue": "allocated" },
        {
          "field": "assignedGang",
          "fromValue": null,
          "toValue": "roofing R-01"
        }
      ],
      "reason": null,
      "createdAt": "2026-12-14T11:00:00.000Z",
      "changedByUserDetails": {
        "_id": "6755e5a6e4b0a1b2c3d4e001",
        "fullName": "Sam Planner",
        "email": "planner@example.com",
        "role": "roofingPlanner"
      }
    }
  ]
}
```

- The `...Details` records are the full records (shortened above). `contractDetails` has no `sorLines`; it is `null` for a job without a contract. `jobAssignmentDetails` is `null` until a gang is assigned; it holds only `gangDetails` (the assignment has no `_id` or dates of its own).
- `jobChangeHistoryDetails` is newest first. It is on the read, update and assign responses, not on create or the list. History values are readable text: names instead of ids, dates as `YYYY-MM-DD`, `fixedPrice` in pounds (`"850.00"`), `location` as `"lat, lng"`, `assignedGang` as `"<type> <gangCode>"`.

## 6. Errors

| Status | Message                                                                                                         | When                                  |
| ------ | --------------------------------------------------------------------------------------------------------------- | ------------------------------------- |
| `404`  | `The selected job was not found. Refresh the job list and select it again`                                      | Read, update, delete, assign          |
| `404`  | `The selected company was not found. Refresh the company list and select it again`                              | Create, update                        |
| `400`  | `<company> is inactive, so a job cannot be created for it. Activate the company and try again`                  | Create (`updated` on update)          |
| `404`  | `The selected client was not found. Refresh the client list and select it again`                                | Create, update                        |
| `400`  | `<client> is inactive, so a job cannot be created for them. Activate the client and try again`                  | Create (`updated` on update)          |
| `400`  | `<client> is not linked to <company>, so a job cannot be created. Add the company to the client and try again`  | Create (`updated` on update)          |
| `404`  | `The selected priority rule was not found. Refresh the priority list and select it again`                       | Create, update                        |
| `404`  | `The selected contract was not found. Refresh the contract list and select it again`                            | Create, update                        |
| `400`  | `Contract <reference> is not for this client and company. Select one of their contracts`                        | Create, update                        |
| `400`  | `Contract <reference> is inactive, so a job cannot be created under it. Activate it or select another contract` | Create (`updated` on update)          |
| `409`  | `The job was changed by another request. Please try again`                                                      | Update, delete, assign: read it again |

The company and client are checked only when one of them is new or changed, and "inactive" only for the one that changed. The contract is checked when it, the company or the client changes; "inactive" only when the contract itself changed. A job can keep an inactive company, client or contract it already has.

## 7. Update

`PATCH /api/v1/jobs/:id`. Send only what changes, with at least one field besides `reason`. It takes the Create fields plus `reason`. `null` clears `connectReference`, `contractId`, `clientDueDate`, `plannedDueDate` and `fixedPrice`. `location` needs both coordinates and cannot be cleared. `status` cannot be changed.

The checks run in this order, and only the first problem is reported:

| Status | Message                                                                                                                         | When                                                                                      |
| ------ | ------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| `400`  | The source rules joined with `. `, e.g. `Contract is required for a Connect job. Client due date is required for a Connect job` | The job after the update breaks the table in section 3; `data.errors[{ field, message }]` |
| `400`  | `Give a reason for changing the priority or a due date`                                                                         | `priorityRuleId`, `clientDueDate` or `plannedDueDate` changes without `reason`            |
| `400`  | `The job type, company and contract of this job cannot be changed because it has <n> visit(s). Create a new job instead`        | One of them changes on a job with visits; `data: { jobVisits }`                           |
| `400`  | `The job type and company cannot change while the job is assigned to a gang`                                                    | The job is assigned                                                                       |
| any    | The link errors of section 6, with "updated"                                                                                    | A new or changed company, client, contract or priority rule                               |

The source rules are checked on the job as it will be, so changing `source` means sending the new source's fields and clearing the old ones with `null`. An update that changes something adds one history entry with every changed field and the `reason`.

## 8. Assign a Gang

`POST /api/v1/jobs/:id/assignments` with `{ "gangId": "<id>" }` assigns a gang to a `new` job. The job becomes `allocated`; the gang, the status and a history entry are saved together. A job has at most one gang. To change it, use section 8a; to remove it, use section 8b.

| Status | Message                                                                                   | When                          |
| ------ | ----------------------------------------------------------------------------------------- | ----------------------------- |
| `400`  | `This job is already assigned to a gang. To use another gang, move the job to it instead` | The job has an assignment     |
| `400`  | `Only new jobs can be assigned to a gang`                                                 | The job's status is not `new` |
| `404`  | `The selected gang was not found. Refresh the gang list and select it again`              | No gang has this id           |
| `400`  | `Gang <gangCode> is inactive and cannot be assigned to a job`                             | The gang is inactive          |
| `400`  | `A <gang type> gang cannot be assigned to a <job type> job`                               | The types differ              |
| `400`  | `The selected gang does not belong to the job's company`                                  | The companies differ          |

Offer only active gangs of the job's company and type: `GET /api/v1/gangs?companyId=<id>&type=<jobType>&status=active`.

## 8a. Move a Job to Another Gang

`PATCH /api/v1/jobs/:id/assignments` with `{ "gangId": "<id>" }` moves an `allocated` job to another gang. The status stays `allocated`. The new gang must follow the same rules as in section 8, and must not be the gang the job already has. The change is saved with a history entry (`assignedGang`, from the old gang to the new one). The response is `data.job`, with the same shape as the job in the other endpoints.

| Status | Message                                                                      | When                                                                                |
| ------ | ---------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| `400`  | `This job is not assigned to a gang. Assign a gang to it first`              | The job has no gang                                                                 |
| `400`  | `Only allocated jobs can be moved to another gang`                           | The job's status is not `allocated`                                                 |
| `400`  | `This job cannot be moved to another gang because it has <n> visit(s)`       | The job has a visit, planned, completed or cancelled; `data.jobVisits` is the count |
| `400`  | `The job is already assigned to gang <gangCode>. Select another gang`        | The selected gang is the current gang                                               |
| `404`  | `The selected gang was not found. Refresh the gang list and select it again` | No gang has this id                                                                 |
| `400`  | `Gang <gangCode> is inactive and cannot be assigned to a job`                | The gang is inactive                                                                |
| `400`  | `A <gang type> gang cannot be assigned to a <job type> job`                  | The types differ                                                                    |
| `400`  | `The selected gang does not belong to the job's company`                     | The companies differ                                                                |
| `404`  | `The selected job was not found. Refresh the job list and select it again`   | No job has this id                                                                  |
| `409`  | `The job was changed by another request. Please try again`                   | Changed at the same moment: read it again                                           |

## 8b. Unassign a Gang

`DELETE /api/v1/jobs/:id/assignments` (no body) takes an `allocated` job off its gang. The job becomes `new` again, `jobAssignmentDetails` is `null`, and a history entry records `assignedGang` and `status`. The response is `data.job`.

| Status | Message                                                                    | When                                                                                |
| ------ | -------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| `400`  | `This job is not assigned to a gang`                                       | The job has no gang                                                                 |
| `400`  | `Only allocated jobs can be taken off their gang`                          | The job's status is not `allocated`                                                 |
| `400`  | `This job cannot be taken off its gang because it has <n> visit(s)`        | The job has a visit, planned, completed or cancelled; `data.jobVisits` is the count |
| `404`  | `The selected job was not found. Refresh the job list and select it again` | No job has this id                                                                  |
| `409`  | `The job was changed by another request. Please try again`                 | Changed at the same moment: read it again                                           |

## 9. Delete

`DELETE /api/v1/jobs/:id` deletes a job that has no visits and no gang assignment. Its history stays on the server, with a `deleted` entry holding the job's last values.

| Status | Message                                                                              | When                                                                       |
| ------ | ------------------------------------------------------------------------------------ | -------------------------------------------------------------------------- |
| `400`  | `This job cannot be deleted because it is used (visits: <n>, gang assignments: <n>)` | The job has visits or an assignment; `data: { jobVisits, jobAssignments }` |

## 10. Stats Overview

`GET /api/v1/jobs/stats/overview` returns the counts for the overview cards:

```json
{
  "status": "success",
  "message": "Job stats retrieved successfully",
  "data": {
    "totalJobs": 12,
    "newJobs": 5,
    "activeJobs": 4,
    "completedJobs": 3,
    "overdueJobs": 2
  }
}
```

| Field           | Meaning                                                                                                   |
| --------------- | --------------------------------------------------------------------------------------------------------- |
| `totalJobs`     | Every job                                                                                                 |
| `newJobs`       | Status `new`, waiting for a gang                                                                          |
| `activeJobs`    | Status `allocated` or `inProgress`                                                                        |
| `completedJobs` | Status `completed`                                                                                        |
| `overdueJobs`   | Not completed and the due date is before today (UTC): `clientDueDate`, or `plannedDueDate` if it has none |

Overdue jobs are also counted under `newJobs` or `activeJobs`.

## 11. Gang Stats Overview

`GET /api/v1/jobs/stats/overview/:gangId` returns the same counts as the stats overview, for the jobs assigned to that gang only: `200 Gang job stats retrieved successfully`, with `totalJobs`, `newJobs`, `activeJobs`, `completedJobs` and `overdueJobs` in `data` (see section 10). A gang with no jobs returns every count as `0`. It takes no query parameters.

Roofing planners can ask for any gang. A roofing operative can ask only for the gang they signed in on.

| Status | Message                                                                      | When                                             |
| ------ | ---------------------------------------------------------------------------- | ------------------------------------------------ |
| `400`  | `Invalid gang ID format`                                                     | `gangId` is not a valid id (`Validation failed`) |
| `403`  | `You can only view the job overview of your own gang`                        | A roofing operative sends another gang's id      |
| `404`  | `The selected gang was not found. Refresh the gang list and select it again` | No gang has this id                              |

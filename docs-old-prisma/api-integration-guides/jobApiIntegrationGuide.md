# Job API Integration Guide

Frontend contract for the Job APIs. Paths are relative to the backend origin (e.g. `http://localhost:5000`).

Base path: `/api/v1/jobs`

TypeScript definitions are in [`src/response-types/jobResponseType.ts`](../../src/response-types/jobResponseType.ts). Copy that file into your frontend project.

## General Rules

- **Response envelope**: `{ "status": "success" | "fail" | "error", "message": string, "data": object | null }`.
- **Content-Type**: `application/json`.
- **Authentication**: requires the `accessToken` cookie. `401` if missing or expired, or if the account is inactive (see the Auth API).
- **Roles**: only `roofingPlanner` can use the job APIs. Every other role, administrator included, gets `403`.
- **Origin check and rate limit**: same as the Auth API.
- **Looked-up records**: a job carries `companyDetails`, `clientDetails`, `contractDetails`, `priorityRuleDetails` and (when assigned) `jobAssignmentDetails`; it does not return their ids. Request bodies still use the ids.
- **Legacy job locations**: the backfill migration assigns existing jobs a randomly selected UK city-center coordinate as a placeholder. Replace it with the actual job location.
- **Audit log**: successful creates, updates, assignments and deletes are recorded on the server. Updates, assignments and deletes are also kept in the job's change history.

## Endpoints

| Method   | Endpoint                       | Description                  |
| -------- | ------------------------------ | ---------------------------- |
| `POST`   | `/api/v1/jobs`                 | Create a job                 |
| `GET`    | `/api/v1/jobs`                 | List jobs                    |
| `GET`    | `/api/v1/jobs/:id`             | Get one job with its history |
| `PATCH`  | `/api/v1/jobs/:id`             | Update a job                 |
| `DELETE` | `/api/v1/jobs/:id`             | Delete a job                 |
| `GET`    | `/api/v1/jobs/stats/overview`  | Job counts                   |
| `POST`   | `/api/v1/jobs/:id/assignments` | Assign a gang to a new job   |

## Job Stats Overview

`GET /api/v1/jobs/stats/overview`

Counts of all jobs, for the overview cards. No parameters.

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

## Create Job

`POST /api/v1/jobs`

### Request body

Unknown fields, including `status`, are rejected. A new job always has the status `new`.

| Field              | Type                           | Connect job | Private job |
| ------------------ | ------------------------------ | ----------- | ----------- |
| `jobType`          | `"roofing" \| "scaffolding"`   | Required    | Required    |
| `source`           | `"connect" \| "private"`       | Required    | Required    |
| `connectReference` | `string`, can repeat           | Required    | Not allowed |
| `companyId`        | `string`, active company       | Required    | Required    |
| `clientId`         | `string`, active client        | Required    | Required    |
| `contractId`       | `string`                       | Required    | Not allowed |
| `address`          | `string`                       | Required    | Required    |
| `location`         | `{ lat: number, lng: number }` | Required    | Required    |
| `priorityRuleId`   | `string`                       | Required    | Required    |
| `clientDueDate`    | `YYYY-MM-DD`                   | Required    | Optional    |
| `plannedDueDate`   | `YYYY-MM-DD`                   | Optional    | Optional    |
| `fixedPrice`       | `number`, pounds, above 0      | Not allowed | Required    |

The client must be linked to the company. A contract must be active and be for that client and company. `fixedPrice` is returned as `fixedPriceInPence`.

```json
{
  "jobType": "roofing",
  "source": "private",
  "companyId": "673f443b2fcf79db12a34568",
  "clientId": "673f443b2fcf79db12a34567",
  "address": "12 Mill Lane, Leeds, LS1 2AB",
  "location": { "lat": 53.8008, "lng": -1.5491 },
  "priorityRuleId": "673f443b2fcf79db12a34900",
  "fixedPrice": 850
}
```

### Success: `201`

```json
{
  "status": "success",
  "message": "Job created successfully",
  "data": {
    "job": {
      "id": "673f443b2fcf79db12a34950",
      "jobType": "roofing",
      "source": "private",
      "connectReference": null,
      "address": "12 Mill Lane, Leeds, LS1 2AB",
      "location": { "lat": 53.8008, "lng": -1.5491 },
      "clientDueDate": null,
      "plannedDueDate": null,
      "fixedPriceInPence": 85000,
      "status": "new",
      "createdAt": "2026-12-10T10:00:00.000Z",
      "updatedAt": "2026-12-10T10:00:00.000Z",
      "companyDetails": {},
      "clientDetails": {},
      "contractDetails": null,
      "priorityRuleDetails": {},
      "jobAssignmentDetails": null
    }
  }
}
```

The `...Details` objects are the full records (shortened to `{}` above).

### Errors

Nothing is saved when an error is returned.

- **400 Validation failed**: a missing, invalid or unknown field, or a field not allowed for the source.
- `location.lat` must be between -90 and 90; `location.lng` must be between -180 and 180.
- **400**: `<company> is inactive, so a job cannot be created for it. Activate the company and try again`.
- **400**: `<client> is inactive, so a job cannot be created for them. Activate the client and try again`.
- **400**: `<client> is not linked to <company>, so a job cannot be created. Add the company to the client and try again`.
- **400**: `Contract <reference> is not for this client and company. Select one of their contracts`.
- **400**: `Contract <reference> is inactive, so a job cannot be created under it. Activate it or select another contract`.
- **401 / 403**: not signed in / not a roofing planner.
- **404**: the selected company, client, priority rule or contract was not found.

## List Jobs

`GET /api/v1/jobs`

Query: `search` (address, Connect reference), `jobType`, `source`, `status`, `companyId`, `clientId`, `contractId`, `priorityRuleId`, `page` (default 1), `limit` (default 10, max 100), `sortBy` (`createdAt` default, `clientDueDate`, `plannedDueDate`, `address`, `status`), `sortOrder` (default `desc`).

Success `200`: `Jobs retrieved successfully`, with `data: { jobs, pagination }`. Each job has the same shape as in Create Job.

## Get Job Details

`GET /api/v1/jobs/:id`

Success `200`: `Job retrieved successfully`, with `data.job`, which also carries `jobChangeHistoryDetails`, newest first. One entry:

```json
{
  "id": "673f443b2fcf79db12a34970",
  "jobId": "673f443b2fcf79db12a34950",
  "action": "updated",
  "changes": [
    { "field": "plannedDueDate", "fromValue": null, "toValue": "2026-12-20" }
  ],
  "reason": "Client asked for a later date",
  "createdAt": "2026-12-11T10:00:00.000Z",
  "changedByUserDetails": {
    "id": "673f443b2fcf79db12a34001",
    "fullName": "Sam Planner",
    "email": "planner@example.com",
    "role": "roofingPlanner"
  }
}
```

Errors: `400` badly formed ID; `404` `The selected job was not found. Refresh the job list and select it again`.

## Assign a Gang to a Job

`POST /api/v1/jobs/:id/assignments`

Assigns an active gang to a `new` job. The gang must belong to the same company and have the same type as the job. The job status changes to `allocated`, and the assignment and status change are saved together. `JobVisit` records are not changed.

Each job can have only one assignment. If it is already assigned, the request is rejected; reassignment and unassignment are not supported yet.

### Request body

```json
{
  "gangId": "673f443b2fcf79db12a34800"
}
```

### Success: `201`

Returns the updated job with `status: "allocated"` and:

```json
{
  "jobAssignmentDetails": {
    "id": "673f443b2fcf79db12a34980",
    "createdAt": "2026-12-12T10:00:00.000Z",
    "updatedAt": "2026-12-12T10:00:00.000Z",
    "gangDetails": {
      "id": "673f443b2fcf79db12a34800",
      "gangCode": "R-01",
      "type": "roofing",
      "status": "active"
    }
  }
}
```

`jobAssignmentDetails` is `null` for jobs that have not been assigned.
The assignment also appears in `jobChangeHistoryDetails` as an `assignedGang` change, alongside the status change from `new` to `allocated`.

### Errors

- **400**: `Only new jobs can be assigned to a gang`.
- **400**: `This job is already assigned to a gang. Reassignment is not supported yet`.
- **400**: `Gang <gangCode> is inactive and cannot be assigned to a job`.
- **400**: the selected gang's type does not match the job type or it belongs to a different company.
- **404**: the job or gang was not found.

## Update Job

`PATCH /api/v1/jobs/:id`

Send only what changes, at least one field. Takes the Create Job fields plus `reason`. `location` can be updated by sending both coordinates. `null` clears `connectReference`, `contractId`, `clientDueDate`, `plannedDueDate` and `fixedPrice`; location cannot be cleared. `status` cannot be changed. The job after the update must follow the Connect and private rules in the table above, so changing `source` means sending the new fields and clearing the old ones.

- `reason` is required when `priorityRuleId`, `clientDueDate` or `plannedDueDate` changes: `400 Give a reason for changing the priority or a due date`.
- With visits, `jobType`, `companyId` and `contractId` cannot change: `400 The job type, company and contract of this job cannot be changed because it has <n> visit(s). Create a new job instead`, with `data: { jobVisits }`.
- While a job is assigned, its `jobType` and `companyId` cannot change.
- Location must contain both coordinates and pass the same latitude and longitude bounds as Create Job.
- A newly chosen company, client, contract or priority rule is checked as in Create Job, with "updated" in place of "created".

Success `200`: `Job updated successfully`, with `data.job` as in Get Job Details.

## Delete Job

`DELETE /api/v1/jobs/:id`

Success `200`: `Job deleted successfully`, with `data: null`. The job's history stays on the server.

Errors: `400 This job cannot be deleted because it is used (visits: <n>, gang assignments: <n>)`, with `data: { jobVisits, jobAssignments }`; `404` as above.

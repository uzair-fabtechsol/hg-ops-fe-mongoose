# Contract API Integration Guide

A contract is an agreement between a client and a company, with the SOR line rates agreed for it. Base path: `/api/v1/contracts`. Types are in [`contractResponseType.ts`](../../src/response-types/contractResponseType.ts).

## 1. General Rules

- Every response is `{ status, message, data }`.
- **Signed in, role-restricted**, with the `accessToken` cookie (send credentials). `administrator` can use every endpoint; `roofingPlanner` can only list and read contracts (the two `GET` endpoints). Other roles get `403`. `401` and `403` messages are in the [Auth guide](./authApiIntegrationGuide.md), as are the origin check and rate limit.
- An invalid or unknown field or parameter returns `400 Validation failed` with `data.errors[{ field, message }]`.

## 2. Endpoints

| Method   | Endpoint                | Success                                                                     | Roles                             |
| -------- | ----------------------- | --------------------------------------------------------------------------- | --------------------------------- |
| `POST`   | `/api/v1/contracts`     | `201 Contract created successfully`, `data.contract`                        | `administrator`                   |
| `GET`    | `/api/v1/contracts`     | `200 Contracts retrieved successfully`, `data.contracts`, `data.pagination` | `administrator`, `roofingPlanner` |
| `GET`    | `/api/v1/contracts/:id` | `200 Contract retrieved successfully`, `data.contract`                      | `administrator`, `roofingPlanner` |
| `PATCH`  | `/api/v1/contracts/:id` | `200 Contract updated successfully`, `data.contract`                        | `administrator`                   |
| `DELETE` | `/api/v1/contracts/:id` | `200 Contract deleted successfully`, `data: null`                           | `administrator`                   |

## 3. Create

| Field                  | Required | Rules                                            |
| ---------------------- | -------- | ------------------------------------------------ |
| `title`                | Yes      | Not empty                                        |
| `reference`            | Yes      | Not empty, unique                                |
| `description`          | Yes      | Not empty                                        |
| `clientId`             | Yes      | A platform client linked to the company          |
| `companyId`            | Yes      | An existing company                              |
| `startDate`, `endDate` | Yes      | `YYYY-MM-DD`; the end is not before the start    |
| `status`               | No       | `active` (default) or `inactive`                 |
| `sorLineIds`           | Yes      | At least one, no duplicates, all of that company |

```json
{
  "title": "Miller roofing 2027",
  "reference": "CT-001",
  "description": "Roof repairs 2027",
  "clientId": "6755e5a6e4b0a1b2c3d4ea00",
  "companyId": "6755e5a6e4b0a1b2c3d4e100",
  "startDate": "2027-01-01",
  "endDate": "2027-12-31",
  "sorLineIds": ["6755e5a6e4b0a1b2c3d4e900"]
}
```

The server gives every new contract a unique `code`: `CON-` and 6 characters from `A`–`Z` and `2`–`9`, without `O` and `I`. It never changes, and sending `code` in a create or update returns `400 Validation failed`.

A private client (source type `private`) cannot have a contract, so offer only platform clients linked to the company.

Pick the company first, then offer only its clients and its SOR lines (`GET /api/v1/sor-lines?companyId=<id>`). Each line's code, description, unit and rate are copied into the contract, so a later SOR line change does not affect it.

## 4. List

| Parameter                         | Default     | Description                                                                 |
| --------------------------------- | ----------- | --------------------------------------------------------------------------- |
| `search`                          | none        | Part of `code`, `title`, `reference` or `description`; do not send it empty |
| `status`, `clientId`, `companyId` | none        | Exact filters                                                               |
| `page`, `limit`                   | `1`, `10`   | `limit` at most 100                                                         |
| `sortBy`                          | `createdAt` | `createdAt`, `reference`, `startDate`, `endDate`, `status`                  |
| `sortOrder`                       | `desc`      | `asc` or `desc`                                                             |

## 5. Response Shape

`data.contract` has `_id`, `code`, `title`, `reference`, `description`, `startDate`, `endDate`, `status`, `clientDetails`, `companyDetails`, `sorLines`, `createdAt` and `updatedAt`. There is no `clientId` or `companyId`. `clientDetails` lists its companies as `companyIds`.

Each item of `sorLines` has its own `_id`, the copied `code`, `description`, `unit`, `rateInPence`, and `sorLineDetails` (the SOR line as it is now, or `null`). Show the copied values as the agreed ones.

## 6. Errors

| Status | Message                                                                                                             | Where                          |
| ------ | ------------------------------------------------------------------------------------------------------------------- | ------------------------------ |
| `404`  | `The selected company was not found. Refresh the company list and select it again`                                  | Create                         |
| `404`  | `The selected client was not found. Refresh the client list and select it again`                                    | Create                         |
| `400`  | `<client> is a private client, so a contract cannot be created. Only platform clients can have contracts`           | Create                         |
| `400`  | `<client> is not linked to <company>, so a contract cannot be created. Add the company to the client and try again` | Create                         |
| `400`  | `A contract with the reference <reference> already exists. Use a different reference`                               | Create                         |
| `404`  | `One or more of the selected SOR lines were not found. Refresh the SOR line list and select them again`             | Create, with `data.sorLineIds` |
| `400`  | `The SOR lines <codes> do not belong to <company>. Select only SOR lines of that company`                           | Create, with `data.sorLineIds` |
| `404`  | `The selected contract was not found. Refresh the contract list and select it again`                                | Details                        |
| `409`  | `A contract code could not be generated. Please try again`                                                          | Create                         |

A `400 Validation failed` has these field messages: `Title is required`, `Reference is required`, `Description is required`, `Start date must be a date in YYYY-MM-DD format`, `End date must be a date in YYYY-MM-DD format`, `End date cannot be before start date`, `At least one SOR line is required`, `Duplicate SOR line IDs are not allowed`, and `Invalid client|company|SOR line|contract ID format`.

## 7. Update and Delete

`PATCH /api/v1/contracts/:id` takes any of the create fields, at least one, with the same formats. `sorLineIds` is the **full list** the contract should have afterwards: lines already on it keep their agreed values and `_id`, new ones are copied from the SOR line as it is now, and missing ones are removed. After changing the company, every line must belong to the new company.

`DELETE /api/v1/contracts/:id` takes no body.

What jobs block:

- Any job: changing the client or company, and deleting.
- A job that is not completed: making the contract inactive.
- A visit that is not cancelled: dates that would leave it outside.
- A visit that used a line: removing that line.

| Status | Message                                                                                                                                       | Where                          |
| ------ | --------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------ |
| `404`  | `The selected contract was not found. Refresh the contract list and select it again`                                                          | Update, delete                 |
| `400`  | `The client and company of contract <reference> cannot be changed because <n> job(s) use it. Create a new contract instead`                   | Update, `data.jobs`            |
| `400`  | `<client> is a private client, so the contract cannot be moved to them. Only platform clients can have contracts`                             | Update (a newly chosen client) |
| `400`  | `<client> is not linked to <company>, so the contract cannot be moved to them. Add the company to the client and try again`                   | Update                         |
| `400`  | `End date cannot be before start date. Change one of the dates and try again`                                                                 | Update                         |
| `400`  | `The dates of contract <reference> cannot be changed because <n> job visit(s) would fall outside them. Choose dates that include every visit` | Update, `data.jobVisits`       |
| `400`  | `Contract <reference> cannot be made inactive because <n> job(s) are not completed. Complete them first`                                      | Update, `data.unfinishedJobs`  |
| `409`  | `The contract was changed by another request. Please try again`                                                                               | Update                         |
| `400`  | `Contract <reference> cannot be deleted because jobs use it. Make it inactive instead`                                                        | Delete, `data.jobs`            |

An empty update returns `400 Validation failed` with `At least one field must be provided for update`. On `409`, reload the contract and retry.

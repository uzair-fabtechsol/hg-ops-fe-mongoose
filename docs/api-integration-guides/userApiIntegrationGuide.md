# User API Integration Guide

The frontend contract for the User APIs: creating users of every role with their sign-in credentials, listing and reading them, activating or deactivating them, setting operatives' hourly rates and inspectors, and the user counts. Paths are relative to the backend origin (e.g. `http://localhost:5000`).

Base path: `/api/v1/users`

TypeScript types for every request and response are in [`src/response-types/userResponseType.ts`](../../src/response-types/userResponseType.ts). Copy that file into the frontend project as it is: it has no imports.

---

## 1. General Rules

- **Response envelope.** Every response, success or error, has the shape `{ "status": "success" | "fail" | "error", "message": "...", "data": { ... } | null }`. `status` is `fail` for a `4xx` and `error` for a `5xx`.
- **Signed in, administrators only, except the list.** Every user endpoint needs the `accessToken` cookie, so send requests with credentials included (`fetch(url, { credentials: "include" })`). `GET /api/v1/users` (the list) is also open to `roofingPlanner` and `roofingOperative`; every other endpoint is for `administrator` only. Other roles get `403`. A user reads their own record through `GET /api/v1/auth/me` (see the [Auth guide](./authApiIntegrationGuide.md)).

  | Status | Message                                             | When                                                  |
  | ------ | --------------------------------------------------- | ----------------------------------------------------- |
  | `401`  | `You are not logged in. Please sign in to continue` | No `accessToken` cookie                               |
  | `401`  | `Invalid or expired access token`                   | Rotate the tokens, then retry once                    |
  | `401`  | `This account is inactive`                          | The account was deactivated; send the user to sign in |
  | `403`  | `You do not have permission to perform this action` | The role is not allowed for this endpoint             |

- **Origin check and rate limit.** As for every API: a request from an origin that is not allowed gets `403 Request origin is not allowed`, and all `/api` routes together allow 500 requests per IP per 30 minutes (`429`). Details in the [Auth guide](./authApiIntegrationGuide.md#1-general-rules).
- **Strict validation.** A missing, invalid or unknown field or query parameter returns `400 Validation failed`, with every problem in `data.errors[{ field, message }]`. `field` is `""` for an error about the whole body or query, such as an unknown field.
- **Request body.** Send `Content-Type: application/json`. Malformed JSON returns `400 Invalid JSON in request body`; a body over 10 kB returns `413 Request body is too large`.
- **IDs and dates.** Ids are 24-character hexadecimal strings under `_id`. Dates are ISO 8601 strings in UTC. A date sent in a request (an effective date) is a calendar day, `YYYY-MM-DD`.
- **Money.** Rates are **sent in pounds** (`15.5` = £15.50, a JSON number) and **returned in whole pence** (`hourlyRateInPence: 1550`). Divide by 100 to show pounds.
- **Looked-up records.** A user's company is returned as `companyDetails` and `companyId` is left out: the company id is `companyDetails._id`. Likewise each rate change carries `changedByUserDetails` instead of `changedByUserId`.
- **Delete is guarded.** A user that gangs or history records use cannot be deleted; deactivate them instead.
- **Audit log.** Every successful create, update and delete is recorded on the server (area `users`). This changes no request or response.

---

## 2. Endpoints Overview

| Method   | Endpoint                              | Description                                               |
| -------- | ------------------------------------- | --------------------------------------------------------- |
| `POST`   | `/api/v1/users`                       | Create a user of any role, with their sign-in credentials |
| `GET`    | `/api/v1/users/:id`                   | One user                                                  |
| `GET`    | `/api/v1/users`                       | List users, with search, filters and paging               |
| `PATCH`  | `/api/v1/users/:id/account-status`    | Activate or deactivate a user                             |
| `PATCH`  | `/api/v1/users/:id/hourly-rate`       | Set an operative's hourly rate                            |
| `PATCH`  | `/api/v1/users/:id/inspector-status`  | Make a scaffolding operative an inspector, or remove it   |
| `GET`    | `/api/v1/users/stats/overview`        | Total, active, inactive and inspector counts              |
| `PATCH`  | `/api/v1/users/:id`                   | Update name, email or company                             |
| `DELETE` | `/api/v1/users/:id`                   | Delete a user that nothing uses                           |
| `PATCH`  | `/api/v1/users/wallboard/access-code` | Replace the wallboard's access code                       |

---

## 3. Roles and Sign-in Credentials

Each role signs in with its own kind of credentials, and creating a user generates them. The server generates every secret; the administrator never chooses one.

| Group     | Roles                                                                           | Signs in with                     | Company                                                                            | How the credentials reach the user                                                      |
| --------- | ------------------------------------------------------------------------------- | --------------------------------- | ---------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| Office    | `director`, `accounts`, `administrator`, `roofingPlanner`, `scaffOpsController` | Email + 8-character password      | Required for `roofingPlanner` and `scaffOpsController`; not allowed for the others | The password is **emailed** to the user; never returned                                 |
| Field     | `roofingOperative`, `scaffoldingOperative`, `opsLeaderPreSurveys`               | 4-digit employee ID + 4-digit PIN | Required                                                                           | The PIN is **returned once** in the create response, for the administrator to hand over |
| Wallboard | `wallboard` (only one can exist)                                                | 8-character access code           | Not allowed                                                                        | The access code is **returned once** in the create response                             |

- The employee ID is unique and returned as `user.employeeId`. The PIN is never the same as the employee ID.
- Passwords and access codes use letters and digits without look-alikes (no `0`/`O`, `1`/`l`/`I`).
- A PIN or access code that was not noted down cannot be shown again: the server keeps only a hash.

**Hourly rates** are for `roofingOperative` and `scaffoldingOperative` only (not `opsLeaderPreSurveys`). **Inspectors** can only be `scaffoldingOperative`s.

---

## 4. The User Record

Details, the list and every update return users in this shape:

```json
{
  "_id": "673f443b2fcf79db12a34569",
  "fullName": "Ali Khan",
  "email": null,
  "employeeId": "4821",
  "accountStatus": "active",
  "role": "scaffoldingOperative",
  "hourlyRateInPence": 1650,
  "hourlyRateHistory": [
    {
      "fromRateInPence": null,
      "toRateInPence": 1550,
      "changeType": "initial",
      "changedAt": "2026-11-21T15:30:00.000Z",
      "effectiveDate": "2026-11-21T00:00:00.000Z",
      "reason": null,
      "changedByUserDetails": {
        "_id": "673f443b2fcf79db12a34567",
        "fullName": "System Administrator",
        "email": "admin@example.com",
        "role": "administrator"
      }
    },
    {
      "fromRateInPence": 1550,
      "toRateInPence": 1650,
      "changeType": "increased",
      "changedAt": "2026-12-08T10:00:00.000Z",
      "effectiveDate": "2027-01-01T00:00:00.000Z",
      "reason": "Annual review",
      "changedByUserDetails": {
        "_id": "673f443b2fcf79db12a34567",
        "fullName": "System Administrator",
        "email": "admin@example.com",
        "role": "administrator"
      }
    }
  ],
  "isInspector": true,
  "createdAt": "2026-11-21T15:30:00.000Z",
  "updatedAt": "2026-12-08T10:00:00.000Z",
  "companyDetails": {
    "_id": "673f443b2fcf79db12a34561",
    "type": "scaffolding",
    "registeredBusinessName": "HG Scaffolding Ltd",
    "companyNumber": "87654321",
    "vatNumber": null,
    "email": "info@hgscaffolding.co.uk",
    "phone": null,
    "fullAddress": "Unit 9 Valley Road, Leeds, LS1 4DY",
    "status": "active",
    "createdAt": "2026-11-21T15:30:00.000Z",
    "updatedAt": "2026-11-21T15:30:00.000Z"
  }
}
```

| Field                    | Type                 | Description                                                                                                                                                     |
| ------------------------ | -------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `_id`                    | `string`             | The user's id                                                                                                                                                   |
| `fullName`               | `string`             | `Wallboard` for the wallboard user                                                                                                                              |
| `email`                  | `string \| null`     | Office roles only, stored in lowercase                                                                                                                          |
| `employeeId`             | `string \| null`     | Field roles only, 4 digits                                                                                                                                      |
| `accountStatus`          | `active \| inactive` | An inactive user cannot sign in                                                                                                                                 |
| `role`                   | `UserRole`           | See section 3. It cannot be changed after creation                                                                                                              |
| `hourlyRateInPence`      | `number \| null`     | The current rate in whole pence; `null` for roles without a rate, or before a rate is set                                                                       |
| `hourlyRateHistory`      | `array`              | Every rate change, oldest first; empty without a rate. Each has `changedByUserDetails` (the administrator who made it, or `null` if that user no longer exists) |
| `isInspector`            | `boolean`            | Only ever `true` for a `scaffoldingOperative`                                                                                                                   |
| `companyDetails`         | `object \| null`     | The user's company; `null` for `administrator`, `director`, `accounts` and `wallboard`                                                                          |
| `createdAt`, `updatedAt` | `string`             | When it was created and last changed                                                                                                                            |

`hourlyRateInPence` is the **latest** rate, even when its `effectiveDate` is still in the future: use the history to show when it applies. Secrets (password, PIN, access code, refresh token) are never returned.

---

## 5. Create a User

`POST /api/v1/users`

### Request body

| Field                     | Type     | Office        | Field             | Wallboard   | Rules                                                                             |
| ------------------------- | -------- | ------------- | ----------------- | ----------- | --------------------------------------------------------------------------------- |
| `role`                    | `string` | Required      | Required          | Required    | A `UserRole`                                                                      |
| `fullName`                | `string` | Required      | Required          | Not allowed | Not empty                                                                         |
| `email`                   | `string` | Required      | Not allowed       | Not allowed | Valid email; must not be taken by any user                                        |
| `companyId`               | `string` | See section 3 | Required          | Not allowed | A company's `_id`                                                                 |
| `accountStatus`           | `string` | Optional      | Optional          | Optional    | `active` (default) or `inactive`                                                  |
| `hourlyRate`              | `number` | Not allowed   | Optional          | Not allowed | `roofingOperative`/`scaffoldingOperative` only. Pounds, `> 0`, at most 2 decimals |
| `hourlyRateEffectiveDate` | `string` | Not allowed   | With `hourlyRate` | Not allowed | `YYYY-MM-DD`, today or later; default today                                       |
| `hourlyRateReason`        | `string` | Not allowed   | With `hourlyRate` | Not allowed | Not empty                                                                         |

```json
{
  "role": "roofingPlanner",
  "fullName": "Jane Planner",
  "email": "jane.planner@example.com",
  "companyId": "673f443b2fcf79db12a34560"
}
```

```json
{
  "role": "scaffoldingOperative",
  "fullName": "Ali Khan",
  "companyId": "673f443b2fcf79db12a34561",
  "hourlyRate": 15.5,
  "hourlyRateEffectiveDate": "2026-12-14",
  "hourlyRateReason": "Starting rate"
}
```

```json
{ "role": "wallboard" }
```

A rate set here becomes the first entry of the rate history (`changeType: "initial"`).

### Success: `201`

The message is `User created successfully`. `data.user` is the new user (section 4); what comes with it depends on the role.

**Office:** `emailSent` tells whether the password email went out.

```json
{
  "status": "success",
  "message": "User created successfully",
  "data": {
    "user": {
      "_id": "673f443b2fcf79db12a34568",
      "fullName": "Jane Planner",
      "email": "jane.planner@example.com",
      "employeeId": null,
      "accountStatus": "active",
      "role": "roofingPlanner",
      "hourlyRateInPence": null,
      "hourlyRateHistory": [],
      "isInspector": false,
      "createdAt": "2026-12-08T10:00:00.000Z",
      "updatedAt": "2026-12-08T10:00:00.000Z",
      "companyDetails": {
        "_id": "673f443b2fcf79db12a34560",
        "type": "roofing",
        "registeredBusinessName": "Houston Group Roofing Ltd",
        "...": "..."
      }
    },
    "emailSent": true
  }
}
```

The email names the role and the password, with a sign-in link to the frontend. If `emailSent` is `false`, the user exists but never got their password, and the password cannot be shown again: tell the administrator.

**Field:** `pin` is returned once. Show it with `user.employeeId` and ask the administrator to note both.

```json
{
  "status": "success",
  "message": "User created successfully",
  "data": {
    "user": {
      "_id": "673f443b2fcf79db12a34569",
      "fullName": "Ali Khan",
      "email": null,
      "employeeId": "4821",
      "accountStatus": "active",
      "role": "scaffoldingOperative",
      "hourlyRateInPence": 1550,
      "hourlyRateHistory": [
        {
          "fromRateInPence": null,
          "toRateInPence": 1550,
          "changeType": "initial",
          "changedAt": "2026-12-08T10:00:00.000Z",
          "effectiveDate": "2026-12-14T00:00:00.000Z",
          "reason": "Starting rate",
          "changedByUserDetails": {
            "_id": "673f443b2fcf79db12a34567",
            "fullName": "System Administrator",
            "email": "admin@example.com",
            "role": "administrator"
          }
        }
      ],
      "isInspector": false,
      "createdAt": "2026-12-08T10:00:00.000Z",
      "updatedAt": "2026-12-08T10:00:00.000Z",
      "companyDetails": {
        "_id": "673f443b2fcf79db12a34561",
        "type": "scaffolding",
        "registeredBusinessName": "HG Scaffolding Ltd",
        "...": "..."
      }
    },
    "pin": "0573"
  }
}
```

**Wallboard:** `accessCode` is returned once.

```json
{
  "status": "success",
  "message": "User created successfully",
  "data": {
    "user": {
      "_id": "673f443b2fcf79db12a3456a",
      "fullName": "Wallboard",
      "email": null,
      "employeeId": null,
      "accountStatus": "active",
      "role": "wallboard",
      "hourlyRateInPence": null,
      "hourlyRateHistory": [],
      "isInspector": false,
      "createdAt": "2026-12-08T10:00:00.000Z",
      "updatedAt": "2026-12-08T10:00:00.000Z",
      "companyDetails": null
    },
    "accessCode": "k7PqZ3wE"
  }
}
```

To tell the three apart, check which key `data` has (`emailSent`, `pin` or `accessCode`), or the role you sent.

### Errors

The body is validated first. Then the checks run in this order, and only the first problem is reported: hourly rate, company, then the role's own fields.

| Status | Message                                             | When                                                                                    |
| ------ | --------------------------------------------------- | --------------------------------------------------------------------------------------- |
| `400`  | `Validation failed`                                 | See the field messages below                                                            |
| `400`  | `Hourly rate is not allowed for this role`          | `hourlyRate` for a role other than `roofingOperative`/`scaffoldingOperative`            |
| `400`  | `Effective date and reason require an hourly rate`  | `hourlyRateEffectiveDate` or `hourlyRateReason` without `hourlyRate`                    |
| `400`  | `Company is not allowed for this role`              | `companyId` for `administrator`, `director`, `accounts` or `wallboard`                  |
| `400`  | `Company is required for this role`                 | No `companyId` for any other role                                                       |
| `404`  | `Company not found`                                 | No company has this `companyId`                                                         |
| `400`  | `Full name is required for this role`               | Office or field role without `fullName`                                                 |
| `400`  | `Email is required for this role`                   | Office role without `email`                                                             |
| `400`  | `A user with this email already exists`             | The email is taken                                                                      |
| `400`  | `Email is not allowed for this role`                | Field role with `email`                                                                 |
| `400`  | `Full name and email are not allowed for this role` | Wallboard with `fullName` or `email`                                                    |
| `400`  | `A wallboard user already exists`                   | A second wallboard                                                                      |
| `400`  | `A record with this value already exists`           | Rare: another request saved the same email, employee ID or wallboard at the same moment |
| `500`  | `Could not generate a unique employee ID`           | Very unlikely (no free 4-digit ID found in 20 tries); retry                             |

Field messages:

| Field                     | Message                                                                                                                                                                          |
| ------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `role`                    | `Invalid option: expected one of "administrator"\|...` (missing or unknown)                                                                                                      |
| `fullName`                | `Full name cannot be empty`                                                                                                                                                      |
| `email`                   | `Please provide a valid email address`                                                                                                                                           |
| `companyId`               | `Invalid company ID format`                                                                                                                                                      |
| `accountStatus`           | `Invalid option: expected one of "active"\|"inactive"`                                                                                                                           |
| `hourlyRate`              | `Rate must be greater than 0`, `Rate is too large`, `Rate can have at most 2 decimal places`, or `Invalid input: expected number, received string` (send a number, not `"15.5"`) |
| `hourlyRateEffectiveDate` | `Effective date must be a date in YYYY-MM-DD format`, `Effective date cannot be in the past`                                                                                     |
| `hourlyRateReason`        | `Reason cannot be empty`                                                                                                                                                         |
| `""`                      | `Unrecognized key: "<name>"` (an unknown field)                                                                                                                                  |

"Today" for an effective date is the UTC day.

---

## 6. One User

`GET /api/v1/users/:id`

### Success: `200`

```json
{
  "status": "success",
  "message": "User retrieved successfully",
  "data": { "user": { "...": "the user, section 4" } }
}
```

### Errors

| Status | Message             | When                                                          |
| ------ | ------------------- | ------------------------------------------------------------- |
| `400`  | `Validation failed` | `:id` is not a 24-character hex id (`Invalid user ID format`) |
| `404`  | `User not found`    | No user has this id                                           |

---

## 7. List Users

`GET /api/v1/users` (`administrator`, `roofingPlanner`, `roofingOperative`)

For a `roofingOperative` every user comes back with `hourlyRateInPence: null` and `hourlyRateHistory: []`, because operatives never see pay.

### Query parameters

All are optional.

| Parameter       | Type                 | Default     | Description                                                                                                                                                                   |
| --------------- | -------------------- | ----------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `search`        | `string`             | none        | Case-insensitive; matches part of `email`, `employeeId` or `fullName`. Special characters match literally. Leave it out rather than sending it empty: `search=` returns `400` |
| `accountStatus` | `active \| inactive` | none        | Only users with this status                                                                                                                                                   |
| `roles`         | `string`             | none        | One role, or several separated by commas (`roles=accounts,director`): users with any of them                                                                                  |
| `companyId`     | `string`             | none        | A company's `_id`: only its users                                                                                                                                             |
| `isInspector`   | `true`               | none        | Only inspectors. `true` is the only value accepted; leave it out for everyone                                                                                                 |
| `page`          | integer `>= 1`       | `1`         | Page number                                                                                                                                                                   |
| `limit`         | integer `1` to `100` | `10`        | Users per page                                                                                                                                                                |
| `sortBy`        | `string`             | `createdAt` | `createdAt`, `fullName`, `email`, `employeeId`, `role` or `accountStatus`                                                                                                     |
| `sortOrder`     | `asc \| desc`        | `desc`      | `desc` is newest first                                                                                                                                                        |

Example: `GET /api/v1/users?roles=roofingOperative,scaffoldingOperative&companyId=673f443b2fcf79db12a34561&accountStatus=active&sortBy=fullName&sortOrder=asc`

Filters and the search combine (all must match). Users with the same `sortBy` value keep a stable order across pages.

### Success: `200`

```json
{
  "status": "success",
  "message": "Users retrieved successfully",
  "data": {
    "users": [{ "...": "users, section 4" }],
    "pagination": {
      "page": 1,
      "limit": 10,
      "totalDocuments": 1,
      "totalPages": 1,
      "hasNextPage": false,
      "hasPrevPage": false
    }
  }
}
```

No match is not an error: `users` is `[]` and `totalDocuments` is `0`. A `page` past the last one also returns an empty `users`, with the real totals.

### Errors

`400 Validation failed`, with these field messages:

| Field         | Message                                                                                       |
| ------------- | --------------------------------------------------------------------------------------------- |
| `search`      | `Too small: expected string to have >=1 characters` (empty)                                   |
| `roles.<n>`   | `Invalid option: expected one of ...` (the `n`th role in the list is unknown, counted from 0) |
| `companyId`   | `Invalid company ID format`                                                                   |
| `isInspector` | `isInspector can only be true`                                                                |
| `limit`       | `Too big: expected number to be <=100`                                                        |
| `sortBy`      | `Invalid option: expected one of "createdAt"\|"fullName"\|...`                                |
| `""`          | `Unrecognized key: "<name>"` (an unknown parameter)                                           |

---

## 8. Activate or Deactivate a User

`PATCH /api/v1/users/:id/account-status`

```json
{ "accountStatus": "inactive" }
```

| Field           | Rules                  |
| --------------- | ---------------------- |
| `accountStatus` | `active` or `inactive` |

A deactivated user cannot sign in, and is signed out at their next request with `401 This account is inactive` (see the [Auth guide](./authApiIntegrationGuide.md#7-inactive-accounts)). Activating them again lets them sign in with the same credentials. Sending the status the user already has is not an error.

### Success: `200`

The message is `User account status updated successfully`; `data.user` is the whole updated user (section 4).

### Errors

| Status | Message                                     | When                                                                            |
| ------ | ------------------------------------------- | ------------------------------------------------------------------------------- |
| `400`  | `Validation failed`                         | `Invalid user ID format`, or `accountStatus` missing or not `active`/`inactive` |
| `403`  | `You cannot change your own account status` | `:id` is the signed-in administrator                                            |
| `404`  | `User not found`                            | No user has this id                                                             |

---

## 9. Set an Hourly Rate

`PATCH /api/v1/users/:id/hourly-rate`

For `roofingOperative` and `scaffoldingOperative` only. Each change is added to the rate history, with the administrator who made it.

```json
{ "hourlyRate": 16.5, "effectiveDate": "2027-01-01", "reason": "Annual review" }
```

| Field           | Required | Rules                                                                         |
| --------------- | -------- | ----------------------------------------------------------------------------- |
| `hourlyRate`    | Yes      | Pounds (a number), `> 0`, at most 2 decimals, different from the current rate |
| `effectiveDate` | No       | `YYYY-MM-DD`, today (UTC) or later; default today                             |
| `reason`        | No       | Not empty                                                                     |

The new history entry's `changeType` is `initial` for the first rate, otherwise `increased` or `decreased`.

### Success: `200`

The message is `User hourly rate updated successfully`; `data.user` is the whole updated user (section 4), with the new rate in `hourlyRateInPence` and the change at the end of `hourlyRateHistory`.

### Errors

| Status | Message                                                     | When                                                                                                                                                                                 |
| ------ | ----------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `400`  | `Validation failed`                                         | `Invalid user ID format`, or the rate, date or reason messages of section 5 (`hourlyRate` → `Rate ...`, `effectiveDate` → `Effective date ...`, `reason` → `Reason cannot be empty`) |
| `404`  | `User not found`                                            | No user has this id                                                                                                                                                                  |
| `400`  | `Hourly rate is not allowed for this role`                  | The user is not a `roofingOperative` or `scaffoldingOperative`                                                                                                                       |
| `400`  | `The user already has this hourly rate`                     | The rate equals the current one                                                                                                                                                      |
| `409`  | `The user was changed by another request. Please try again` | The user changed between reading and saving; reload and retry                                                                                                                        |

---

## 10. Set or Remove Inspector

`PATCH /api/v1/users/:id/inspector-status`

```json
{ "isInspector": true }
```

| Field         | Rules                                                                                         |
| ------------- | --------------------------------------------------------------------------------------------- |
| `isInspector` | A JSON boolean (not `"true"`). `true` for a `scaffoldingOperative` only; `false` for any user |

### Success: `200`

The message is `User inspector status updated successfully`; `data.user` is the whole updated user (section 4).

### Errors

| Status | Message                                                 | When                                                                |
| ------ | ------------------------------------------------------- | ------------------------------------------------------------------- |
| `400`  | `Validation failed`                                     | `Invalid user ID format`, or `isInspector` missing or not a boolean |
| `404`  | `User not found`                                        | No user has this id                                                 |
| `400`  | `Only a scaffolding operative can be made an inspector` | `true` for any other role                                           |

---

## 11. User Counts

`GET /api/v1/users/stats/overview`

No parameters. Counts every user, of every role.

### Success: `200`

```json
{
  "status": "success",
  "message": "User stats retrieved successfully",
  "data": {
    "totalUsers": 42,
    "activeUsers": 39,
    "inactiveUsers": 3,
    "inspectors": 4
  }
}
```

`inspectors` counts users with `isInspector: true`, active or not. Only the general errors of section 1 can occur.

## Update a User

`PATCH /api/v1/users/:id` (administrators only)

Send at least one field. The role cannot be changed.

| Field       | Rules                                                                                                                                             |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `fullName`  | Not empty. Not allowed for the wallboard                                                                                                          |
| `email`     | A valid email, not used by another user. Office roles only; stored in lowercase                                                                   |
| `companyId` | An existing company. Not for administrator, director, accounts or wallboard. Cannot change while the user is in a gang as leader, member or cover |

Success is `200` `User updated successfully`, with the user and its `companyDetails` in `data.user`.

| Status | Message                                                                                                                     |
| ------ | --------------------------------------------------------------------------------------------------------------------------- |
| `400`  | `Validation failed` (an empty body gives `At least one field must be provided for update`)                                  |
| `400`  | `Full name and email are not allowed for this role`                                                                         |
| `400`  | `Email is not allowed for this role`                                                                                        |
| `400`  | `A user with this email already exists`                                                                                     |
| `400`  | `Company is not allowed for this role`                                                                                      |
| `400`  | `The company of this user cannot be changed because they are the leader, a member or a cover in <n> gang(s)` (`data.gangs`) |
| `404`  | `User not found`, `Company not found`                                                                                       |

## Delete a User

`DELETE /api/v1/users/:id` (administrators only). No body. Success is `200` `User deleted successfully` with `data: null`.

| Status | Message                                                                                                                                                                                                       |
| ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `403`  | `You cannot delete your own account`                                                                                                                                                                          |
| `404`  | `User not found`                                                                                                                                                                                              |
| `400`  | `<user> cannot be deleted because gangs or history records use this user. Make the account inactive instead` (`data.gangs`, `gangHistories`, `jobHistories`, `jobVisitHistories`, `auditLogs`, `rateChanges`) |
| `400`  | `This user cannot be changed while a timer is running on visit <n> on <date>. Complete that visit first`, `data.ongoingJobVisitId`                                                                            | Any user update or delete, while the user has a timer that is not stopped on any visit |

A user who has done any tracked action has audit logs, so offer **deactivate** (`PATCH /api/v1/users/:id/account-status`) when delete is refused.

## Change the Wallboard Access Code

`PATCH /api/v1/users/wallboard/access-code` (administrators only). No body and no id: there is only one wallboard user. The wallboard is one shared screen with no person behind it, so only an administrator changes its code.

The server generates a new access code and returns it **once**, as in [Create a User](#5-create-a-user). It is never shown again, so show it to the administrator to copy. The old code stops working at once. The wallboard's refresh token is also revoked, so a screen signed in with the old code cannot renew its session: it is signed out when its access token expires.

Success is `200` `Wallboard access code changed successfully`:

```json
{
  "status": "success",
  "message": "Wallboard access code changed successfully",
  "data": {
    "user": {
      "_id": "673f443b2fcf79db12a3456a",
      "fullName": "Wallboard",
      "role": "wallboard",
      "accountStatus": "active",
      "...": "..."
    },
    "accessCode": "k7PqZ3wE"
  }
}
```

`data.user` is the whole user (section 4).

| Status | Message                    | When                     |
| ------ | -------------------------- | ------------------------ |
| `404`  | `Wallboard user not found` | No wallboard user exists |

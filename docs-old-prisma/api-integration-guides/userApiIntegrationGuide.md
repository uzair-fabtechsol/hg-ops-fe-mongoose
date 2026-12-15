# User API Integration Guide

Frontend contract for the User APIs. Paths are relative to the backend origin (e.g. `http://localhost:5000`).

Base path: `/api/v1/users`

TypeScript definitions are in [`src/response-types/userResponseType.ts`](../../src/response-types/userResponseType.ts). Copy that file into your frontend project.

---

## 1. General Rules

- **Response envelope**: `{ "status": "success" | "fail" | "error", "message": string, "data": object | null }`.
- **Strict validation**: undocumented body fields return `400 Validation failed` (with `data.errors[{ field, message }]`).
- **Content-Type**: `application/json`.
- **Authentication**: requires the `accessToken` cookie (call with credentials included). `401` if missing or expired, or if the account is inactive (see the Auth API).
- **Roles**: every user endpoint is restricted to `administrator` (`403` otherwise).
- **Origin check and rate limit**: same as the Auth API.
- **Looked-up records**: a response that carries `companyDetails` or `changedByUserDetails` does not send `companyId` or `changedByUserId`. Read the id from `companyDetails.id` (or `changedByUserDetails.id`). Request bodies and query parameters still use the ids.
- **Audit log**: successful creates, updates (details, account status, hourly rate, inspector status) and deletes are recorded on the server. Reads and failed requests are not. This changes no request or response.
- **Inspector**: every user has `isInspector` (`false` by default). Only a `scaffoldingOperative` can be made an inspector. It cannot be set when creating a user.
- **Hourly rate**: only `roofingOperative` and `scaffoldingOperative` can have one. You send `hourlyRate` in pounds (e.g. `19.99` or `40.00`); responses return `hourlyRateInPence` in whole pence (e.g. `1999` or `4000`). It is `null` for every other role and for operatives without a rate. It is never returned by the Auth API.
- **Hourly rate history**: every user response here has `hourlyRateHistory`, described below. It is never returned by the Auth API.

### `hourlyRateHistory`

A list with one entry for each time the rate was set, oldest first. It is `[]` for users without a rate. For a rate saved before the history existed, a data migration adds one `initial` entry: `changedByUserDetails` is the administrator, `changedAt` and `effectiveDate` come from the user's creation date, and `reason` is `Added by data migration: rate set before history was recorded`.

| Field                  | Type             | Meaning                                                                                                          |
| ---------------------- | ---------------- | ---------------------------------------------------------------------------------------------------------------- |
| `fromRateInPence`      | `number \| null` | The rate before the change, `null` if there was none                                                             |
| `toRateInPence`        | `number`         | The new rate                                                                                                     |
| `changeType`           | `string`         | `initial` (there was no rate), `increased` or `decreased`                                                        |
| `changedByUserDetails` | `object \| null` | The administrator who made the change: `id`, `fullName`, `email` and `role`; `null` if the user no longer exists |
| `changedAt`            | `string`         | When the change was saved                                                                                        |
| `effectiveDate`        | `string`         | The day the rate applies from, at `00:00` UTC                                                                    |
| `reason`               | `string \| null` | The note sent with the change                                                                                    |

The new rate becomes `hourlyRateInPence` **as soon as it is saved**, even when `effectiveDate` is in the future. Anything that calculates pay must read `effectiveDate` from the history.

```json
{
  "fromRateInPence": null,
  "toRateInPence": 1999,
  "changeType": "initial",
  "changedByUserDetails": {
    "id": "673f443b2fcf79db12a34500",
    "fullName": "System Administrator",
    "email": "admin@example.com",
    "role": "administrator"
  },
  "changedAt": "2026-11-23T10:00:00.000Z",
  "effectiveDate": "2026-11-23T00:00:00.000Z",
  "reason": null
}
```

---

## 2. Endpoints Overview

| Method   | Endpoint                             | Description                                                         |
| -------- | ------------------------------------ | ------------------------------------------------------------------- |
| `POST`   | `/api/v1/users`                      | Create a user (administrator only)                                  |
| `GET`    | `/api/v1/users`                      | List users with search, filters and pagination (administrator only) |
| `GET`    | `/api/v1/users/:id`                  | Get one user by ID (administrator only)                             |
| `PATCH`  | `/api/v1/users/:id/account-status`   | Activate or deactivate a user (administrator only)                  |
| `PATCH`  | `/api/v1/users/:id/hourly-rate`      | Set an operative's hourly rate (administrator only)                 |
| `PATCH`  | `/api/v1/users/:id/inspector-status` | Set or remove a user's inspector flag (administrator only)          |
| `GET`    | `/api/v1/users/stats/overview`       | Get the user counts (administrator only)                            |
| `PATCH`  | `/api/v1/users/:id`                  | Update a user's name, email or company (administrator only)         |
| `DELETE` | `/api/v1/users/:id`                  | Delete a user (administrator only)                                  |

---

## 3. Create User

`POST /api/v1/users`

Users sign in differently depending on their role:

| Category  | Roles                                                                           | Sign-in           |
| --------- | ------------------------------------------------------------------------------- | ----------------- |
| Office    | `administrator`, `director`, `roofingPlanner`, `scaffOpsController`, `accounts` | email + password  |
| Field     | `roofingOperative`, `scaffoldingOperative`, `opsLeaderPreSurveys`               | employee ID + PIN |
| Wallboard | `wallboard`                                                                     | passcode only     |

### Request body

| Field                     | Type                     | Rules                                                                                                                                                                                                                       |
| ------------------------- | ------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `fullName`                | `string`                 | Non-empty. **Required** for office and field roles, not allowed for `wallboard`                                                                                                                                             |
| `email`                   | `string`                 | _Optional_, valid email                                                                                                                                                                                                     |
| `accountStatus`           | `"active" \| "inactive"` | _Optional_                                                                                                                                                                                                                  |
| `role`                    | `UserRole`               | **Required**, one of the 9 roles listed above                                                                                                                                                                               |
| `companyId`               | `string`                 | 24-char hex company ID. **Required** for every role except `administrator`, `director`, `accounts` and `wallboard`, and not allowed for those four (`400`). `404 Company not found` if it does not exist                    |
| `hourlyRate`              | `number`                 | _Optional_, `roofingOperative` and `scaffoldingOperative` only (`400 Hourly rate is not allowed for this role` otherwise). In pounds, greater than 0, at most 2 decimal places, at most `21474836.47`. A string is rejected |
| `hourlyRateEffectiveDate` | `string`                 | _Optional_, only with `hourlyRate`. `YYYY-MM-DD`, today (UTC) or later. Today if not sent                                                                                                                                   |
| `hourlyRateReason`        | `string`                 | _Optional_, only with `hourlyRate`. Non-empty                                                                                                                                                                               |

`hourlyRateEffectiveDate` or `hourlyRateReason` without `hourlyRate` returns `400 Effective date and reason require an hourly rate`.

### Office roles

`email` is required (`400` otherwise). The server generates a random 8-character password (the request cannot set one), hashes it, creates the user, and emails the sign-in details to the user. The password is never returned in the response.

Success: `201`

```json
{
  "status": "success",
  "message": "User created successfully",
  "data": {
    "user": {
      "id": "673f443b2fcf79db12a34567",
      "fullName": "Jane Planner",
      "email": "jane.planner@example.com",
      "employeeId": null,
      "accountStatus": "active",
      "role": "roofingPlanner",
      "hourlyRateInPence": null,
      "hourlyRateHistory": [],
      "isInspector": false,
      "companyDetails": {
        "id": "673f443b2fcf79db12a34560",
        "...": "company fields"
      },
      "createdAt": "2026-11-23T10:00:00.000Z",
      "updatedAt": "2026-11-23T10:00:00.000Z"
    },
    "emailSent": true
  }
}
```

`emailSent` is `false` when the user was saved but the email failed to send.

A duplicate email returns `400`.

### Field roles

Send `fullName`, `role`, `companyId` and optionally `accountStatus` and `hourlyRate` (with `hourlyRateEffectiveDate` and `hourlyRateReason`). A rate sent here is the first entry of `hourlyRateHistory`. `email` is not allowed (`400`). The server generates a unique 4-digit employee ID and a different 4-digit PIN, stores the PIN hashed, and creates the user. Nothing is emailed, so the PIN is returned once in the response. Show it to the administrator to hand over; it cannot be retrieved later.

Success: `201`

```json
{
  "status": "success",
  "message": "User created successfully",
  "data": {
    "user": {
      "id": "673f443b2fcf79db12a34568",
      "fullName": "Sam Operative",
      "email": null,
      "employeeId": "4821",
      "accountStatus": "active",
      "role": "roofingOperative",
      "hourlyRateInPence": 1999,
      "hourlyRateHistory": [
        {
          "fromRateInPence": null,
          "toRateInPence": 1999,
          "changeType": "initial",
          "changedByUserDetails": {
            "id": "673f443b2fcf79db12a34500",
            "fullName": "System Administrator",
            "email": "admin@example.com",
            "role": "administrator"
          },
          "changedAt": "2026-11-23T10:00:00.000Z",
          "effectiveDate": "2026-11-23T00:00:00.000Z",
          "reason": null
        }
      ],
      "isInspector": false,
      "companyDetails": {
        "id": "673f443b2fcf79db12a34560",
        "...": "company fields"
      },
      "createdAt": "2026-11-23T10:00:00.000Z",
      "updatedAt": "2026-11-23T10:00:00.000Z"
    },
    "pin": "7305"
  }
}
```

### Wallboard

Send only `role: "wallboard"` and optionally `accountStatus`. `fullName` and `email` are not allowed (`400`). The server sets the full name to `Wallboard`, generates an 8-character access code and stores it hashed. Only one wallboard user can exist (`400 A wallboard user already exists`). Nothing is emailed, so the access code is returned once in the response and cannot be retrieved later.

Success: `201`

```json
{
  "status": "success",
  "message": "User created successfully",
  "data": {
    "user": {
      "id": "673f443b2fcf79db12a34569",
      "fullName": "Wallboard",
      "email": null,
      "employeeId": null,
      "accountStatus": "active",
      "role": "wallboard",
      "hourlyRateInPence": null,
      "hourlyRateHistory": [],
      "isInspector": false,
      "companyDetails": null,
      "createdAt": "2026-11-23T10:00:00.000Z",
      "updatedAt": "2026-11-23T10:00:00.000Z"
    },
    "accessCode": "Hk7Pq3Zt"
  }
}
```

---

## 4. Get User Details

`GET /api/v1/users/:id`

Returns one user by its 24-character hexadecimal ObjectId, with its `companyDetails` object (the full company record). `companyDetails` is `null` for `administrator`, `director`, `accounts` and `wallboard`, which have no company. Secret fields (password, PIN and access code hashes, refresh token hash) are never returned.

### Success: `200`

```json
{
  "status": "success",
  "message": "User retrieved successfully",
  "data": {
    "user": {
      "id": "673f443b2fcf79db12a34567",
      "fullName": "Jane Planner",
      "email": "jane.planner@example.com",
      "employeeId": null,
      "accountStatus": "active",
      "role": "roofingPlanner",
      "hourlyRateInPence": null,
      "hourlyRateHistory": [],
      "isInspector": false,
      "companyDetails": {
        "id": "673f443b2fcf79db12a34560",
        "registeredBusinessName": "Houston Group Roofing Ltd",
        "companyNumber": "12345678",
        "vatNumber": null,
        "email": "info@houstongroup.co.uk",
        "phone": null,
        "fullAddress": "Unit 4 Valley Road, Leeds, LS1 4DY",
        "status": "active",
        "createdAt": "2026-11-21T15:30:00.000Z",
        "updatedAt": "2026-11-21T15:30:00.000Z"
      },
      "createdAt": "2026-11-23T10:00:00.000Z",
      "updatedAt": "2026-11-23T10:00:00.000Z"
    }
  }
}
```

### Errors

- **400 Validation failed**: a badly formed `:id` (`Invalid user ID format` in `data.errors`).
- **404 Not Found**: `User not found`

---

## 5. Get All Users

`GET /api/v1/users`

Returns a paginated list of users with search and filters. Each user also carries its `companyDetails` object (the full company record), or `null` for `administrator`, `director`, `accounts` and `wallboard`. Secret fields are never returned.

### Query parameters

| Parameter       | Type                     | Default       | Description                                                                                          |
| --------------- | ------------------------ | ------------- | ---------------------------------------------------------------------------------------------------- |
| `search`        | `string`                 | _(none)_      | Case-insensitive search across `email`, `employeeId` and `fullName`. Special characters are escaped. |
| `accountStatus` | `"active" \| "inactive"` | _(none)_      | Filter by account status                                                                             |
| `roles`         | `string`                 | _(none)_      | Filter by one role, or several separated by commas. A user matching any of them is returned          |
| `companyId`     | `string`                 | _(none)_      | Filter by company (24-char hex ID)                                                                   |
| `isInspector`   | `"true"`                 | _(none)_      | When sent, only users with `isInspector` `true` are returned. Any other value returns `400`          |
| `page`          | `number`                 | `1`           | Page number (integer >= 1)                                                                           |
| `limit`         | `number`                 | `10`          | Records per page (integer 1 to 100)                                                                  |
| `sortBy`        | `string`                 | `"createdAt"` | One of `createdAt`, `fullName`, `email`, `employeeId`, `role`, `accountStatus`                       |
| `sortOrder`     | `"asc" \| "desc"`        | `"desc"`      | Sort direction                                                                                       |

### Example request

```
GET /api/v1/users?page=1&limit=10&roles=roofingOperative,scaffoldingOperative&accountStatus=active&search=sam&sortBy=createdAt&sortOrder=desc
```

`roles` takes the role names separated by commas, without brackets or quotes (`roles=accounts` or `roles=accounts,director`). Repeating the parameter (`roles=accounts&roles=director`), an empty value or a trailing comma returns `400 Validation failed`. The former `role` parameter is no longer accepted.

### Success: `200`

```json
{
  "status": "success",
  "message": "Users retrieved successfully",
  "data": {
    "users": [
      {
        "id": "673f443b2fcf79db12a34568",
        "fullName": "Sam Operative",
        "email": null,
        "employeeId": "4821",
        "accountStatus": "active",
        "role": "roofingOperative",
        "hourlyRateInPence": 1999,
        "hourlyRateHistory": [
          {
            "fromRateInPence": null,
            "toRateInPence": 1999,
            "changeType": "initial",
            "changedByUserDetails": {
              "id": "673f443b2fcf79db12a34500",
              "fullName": "System Administrator",
              "email": "admin@example.com",
              "role": "administrator"
            },
            "changedAt": "2026-11-23T10:00:00.000Z",
            "effectiveDate": "2026-11-23T00:00:00.000Z",
            "reason": null
          }
        ],
        "isInspector": false,
        "companyDetails": {
          "id": "673f443b2fcf79db12a34560",
          "registeredBusinessName": "Houston Group Roofing Ltd",
          "companyNumber": "12345678",
          "vatNumber": null,
          "email": "info@houstongroup.co.uk",
          "phone": null,
          "fullAddress": "Unit 4 Valley Road, Leeds, LS1 4DY",
          "status": "active",
          "createdAt": "2026-11-21T15:30:00.000Z",
          "updatedAt": "2026-11-21T15:30:00.000Z"
        },
        "createdAt": "2026-11-23T10:00:00.000Z",
        "updatedAt": "2026-11-23T10:00:00.000Z"
      }
    ],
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

An invalid query value (unknown role, bad `companyId`, unknown `sortBy`) returns `400 Validation failed`.

---

## 6. Update User Account Status

`PATCH /api/v1/users/:id/account-status`

Activates or deactivates a user. An inactive user cannot sign in or refresh tokens, and their next request to a protected endpoint is rejected with `401 This account is inactive` and logs them out.

### Request body

| Field           | Type                     | Rules        |
| --------------- | ------------------------ | ------------ |
| `accountStatus` | `"active" \| "inactive"` | **Required** |

### Success: `200`

Returns the updated user with its `companyDetails` object, the same shape as Get User Details.

```json
{
  "status": "success",
  "message": "User account status updated successfully",
  "data": {
    "user": {
      "id": "673f443b2fcf79db12a34567",
      "fullName": "Jane Planner",
      "email": "jane.planner@example.com",
      "employeeId": null,
      "accountStatus": "inactive",
      "role": "roofingPlanner",
      "hourlyRateInPence": null,
      "hourlyRateHistory": [],
      "isInspector": false,
      "companyDetails": {
        "id": "673f443b2fcf79db12a34560",
        "...": "company fields"
      },
      "createdAt": "2026-11-23T10:00:00.000Z",
      "updatedAt": "2026-11-24T09:00:00.000Z"
    }
  }
}
```

### Errors

- **400 Validation failed**: invalid `:id` (`Invalid user ID format`), missing or invalid `accountStatus`, or unknown fields.
- **403**: `You cannot change your own account status`.
- **404**: `User not found`.

---

## 7. Update User Hourly Rate

`PATCH /api/v1/users/:id/hourly-rate`

Sets or replaces the hourly rate of a `roofingOperative` or `scaffoldingOperative` (any other role gets `400 Hourly rate is not allowed for this role`). The new rate becomes the current rate at once, and an entry is added to `hourlyRateHistory`. Sending the current rate is rejected, even with a different date or reason. A rate cannot be cleared back to `null`.

### Request body

| Field           | Type     | Rules                                                                                                                                                   |
| --------------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `hourlyRate`    | `number` | **Required**, in pounds, greater than 0, at most 2 decimal places, at most `21474836.47`. A string is rejected. Sending `hourlyRateInPence` is rejected |
| `effectiveDate` | `string` | _Optional_, `YYYY-MM-DD`, today (UTC) or later. Today if not sent. A date and time, or a past date, is rejected                                         |
| `reason`        | `string` | _Optional_, non-empty, e.g. `Annual review`                                                                                                             |

```json
{
  "hourlyRate": 21.5,
  "effectiveDate": "2027-01-01",
  "reason": "Annual review"
}
```

### Success: `200`

Returns the updated user with its `companyDetails` object, the same shape as Get User Details. The message is `User hourly rate updated successfully`.

```json
{
  "status": "success",
  "message": "User hourly rate updated successfully",
  "data": {
    "user": {
      "id": "673f443b2fcf79db12a34568",
      "fullName": "Sam Operative",
      "email": null,
      "employeeId": "4821",
      "accountStatus": "active",
      "role": "roofingOperative",
      "hourlyRateInPence": 2150,
      "hourlyRateHistory": [
        {
          "fromRateInPence": 1999,
          "toRateInPence": 2150,
          "changeType": "increased",
          "changedByUserDetails": {
            "id": "673f443b2fcf79db12a34500",
            "fullName": "System Administrator",
            "email": "admin@example.com",
            "role": "administrator"
          },
          "changedAt": "2026-12-01T09:00:00.000Z",
          "effectiveDate": "2027-01-01T00:00:00.000Z",
          "reason": "Annual review"
        }
      ],
      "isInspector": false,
      "companyDetails": {
        "id": "673f443b2fcf79db12a34560",
        "...": "company fields"
      },
      "createdAt": "2026-11-23T10:00:00.000Z",
      "updatedAt": "2026-12-01T09:00:00.000Z"
    }
  }
}
```

### Errors

- **400 Validation failed**: invalid `:id` (`Invalid user ID format`), missing or invalid `hourlyRate`, an `effectiveDate` that is not `YYYY-MM-DD` (`Effective date must be a date in YYYY-MM-DD format`) or is in the past (`Effective date cannot be in the past`), an empty `reason` (`Reason cannot be empty`), or unknown fields.
- **400**: `Hourly rate is not allowed for this role`.
- **400**: `The user already has this hourly rate`.
- **404**: `User not found`.
- **409**: `The user was changed by another request. Please try again`.

---

## 8. Update User Inspector Status

`PATCH /api/v1/users/:id/inspector-status`

Makes a user an inspector or removes it. Only a user with the role `scaffoldingOperative` can be made an inspector; `false` is accepted for any user. The role does not change. Sending the current value succeeds and changes nothing else.

### Request body

| Field         | Type      | Rules                               |
| ------------- | --------- | ----------------------------------- |
| `isInspector` | `boolean` | **Required**. A string is rejected. |

```json
{
  "isInspector": true
}
```

### Success: `200`

Returns the updated user with its `companyDetails` object, the same shape as Get User Details.

```json
{
  "status": "success",
  "message": "User inspector status updated successfully",
  "data": {
    "user": {
      "id": "673f443b2fcf79db12a34568",
      "fullName": "Alex Scaffolder",
      "email": null,
      "employeeId": "4821",
      "accountStatus": "active",
      "role": "scaffoldingOperative",
      "hourlyRateInPence": 1999,
      "hourlyRateHistory": [],
      "isInspector": true,
      "companyDetails": {
        "id": "673f443b2fcf79db12a34560",
        "...": "company fields"
      },
      "createdAt": "2026-11-23T10:00:00.000Z",
      "updatedAt": "2026-11-27T09:00:00.000Z"
    }
  }
}
```

### Errors

- **400 Validation failed**: invalid `:id` (`Invalid user ID format`), missing or non-boolean `isInspector`, or unknown fields.
- **400**: `Only a scaffolding operative can be made an inspector`.
- **404**: `User not found`.

---

## 9. Get User Stats Overview

`GET /api/v1/users/stats/overview`

Returns user counts across all companies and roles. It takes no parameters or body.

| Field           | Counts                                                      |
| --------------- | ----------------------------------------------------------- |
| `totalUsers`    | Every user, including the signed-in one and the wallboard   |
| `activeUsers`   | Users with `accountStatus` `active`                         |
| `inactiveUsers` | Users with `accountStatus` `inactive`                       |
| `inspectors`    | Users with `isInspector` `true`, whether active or inactive |

### Success: `200`

```json
{
  "status": "success",
  "message": "User stats retrieved successfully",
  "data": {
    "totalUsers": 42,
    "activeUsers": 38,
    "inactiveUsers": 4,
    "inspectors": 3
  }
}
```

---

## 10. Update User

`PATCH /api/v1/users/:id`

### Request body

Send at least one field. Unknown fields, including `role`, are rejected: the role cannot be changed.

| Field       | Type     | Rules                                                                                          |
| ----------- | -------- | ---------------------------------------------------------------------------------------------- |
| `fullName`  | `string` | Non-empty. Not allowed for `wallboard`                                                         |
| `email`     | `string` | Valid email, office roles only, not used by another user. The user signs in with the new email |
| `companyId` | `string` | Only for roles that have a company. Blocked while the user is in any gang                      |

### Success: `200`

`data.user` has the same shape as Get User Details. The message is `User updated successfully`.

### Errors

- **400 Validation failed**: invalid `:id`, no fields, invalid or unknown fields.
- **400**: `Full name and email are not allowed for this role`, `Email is not allowed for this role`, `Company is not allowed for this role` or `A user with this email already exists`.
- **400**: `The company of this user cannot be changed because they are the leader, a member or a cover in <n> gang(s)`, with `data: { gangs }`.
- **404**: `User not found` or `Company not found`.

---

## 11. Delete User

`DELETE /api/v1/users/:id`

Permanently deletes a user that no record uses. No request body. A user who has any audit log (which includes their own actions) cannot be deleted; set the account to `inactive` instead.

### Success: `200`

`data` is `null`. The message is `User deleted successfully`.

### Errors

- **400 Validation failed**: `Invalid user ID format`.
- **400**: `<user> cannot be deleted because gangs or history records use this user. Make the account inactive instead`, with `data: { gangs, gangHistories, jobHistories, auditLogs, rateChanges }`.
- **403**: `You cannot delete your own account`.
- **404**: `User not found`.

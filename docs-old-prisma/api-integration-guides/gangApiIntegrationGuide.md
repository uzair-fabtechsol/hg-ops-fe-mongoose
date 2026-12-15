# Gang API Integration Guide

Frontend contract for the Gang APIs. Paths are relative to the backend origin (e.g. `http://localhost:5000`).

Base path: `/api/v1/gangs`

TypeScript definitions are in [`src/response-types/gangResponseType.ts`](../../src/response-types/gangResponseType.ts). Copy that file into your frontend project.

---

## 1. General Rules

- **Response envelope**: `{ "status": "success" | "fail" | "error", "message": string, "data": object | null }`.
- **Strict validation**: undocumented body fields or query parameters return `400 Validation failed` (with `data.errors[{ field, message }]`).
- **Content-Type**: `application/json`.
- **Authentication**: requires the `accessToken` cookie (call with credentials included). `401` if missing or expired, or if the account is inactive (see the Auth API).
- **Roles**: `administrator` can use every gang endpoint. `roofingPlanner` can list gangs (`GET /api/v1/gangs`) only. Other roles are denied with `403`.
- **Origin check and rate limit**: same as the Auth API.
- **Looked-up records**: a gang carries `companyDetails` and no `companyId`. The leader and each member carry `userDetails` and `coverUserDetails` and no `userId` or `coverUserId`. Request bodies and query parameters still use ids.
- **Audit log**: successful creates, updates and deletes are recorded on the server. Reads and failed requests are not.

### Gang size

A gang has exactly one leader and any number of other members that its **gang setting** allows. The setting of the same type (see the Roofing and Scaffolding Gang Setting APIs) is read on every create:

- the leader and the members together can be at most `maxMembersPerGang`;
- they must be at least `understaffedThreshold`;
- without a saved setting, no gang of that type can be created.

### Who can be in a gang

| Gang type     | Leader and members must have the role |
| ------------- | ------------------------------------- |
| `roofing`     | `roofingOperative`                    |
| `scaffolding` | `scaffoldingOperative`                |

Each of them must belong to the gang's company and have an active account. The same person can lead or be a member of several gangs, but appears only once in one gang. Leading a scaffolding gang does not make anyone an inspector.

---

## 2. Endpoints Overview

| Method   | Endpoint                                   | Description                                    |
| -------- | ------------------------------------------ | ---------------------------------------------- |
| `POST`   | `/api/v1/gangs`                            | Create a gang                                  |
| `GET`    | `/api/v1/gangs`                            | List gangs with search, filters and pagination |
| `GET`    | `/api/v1/gangs/:id`                        | Get one gang by ID                             |
| `PATCH`  | `/api/v1/gangs/:id/code-and-status`        | Update the code or status of a gang            |
| `PATCH`  | `/api/v1/gangs/:id/leader-cover`           | Set the cover status of the gang leader        |
| `PATCH`  | `/api/v1/gangs/:id/member-cover/:memberId` | Set the cover status of a gang member          |
| `DELETE` | `/api/v1/gangs/:id`                        | Delete a gang                                  |

---

## 3. Create Gang

`POST /api/v1/gangs`

### Request body

| Field           | Type                         | Rules                                                                                      |
| --------------- | ---------------------------- | ------------------------------------------------------------------------------------------ |
| `gangCode`      | `string`                     | **Required**, non-empty. Unique among gangs of the same type (case-sensitive)              |
| `type`          | `"roofing" \| "scaffolding"` | **Required**                                                                               |
| `companyId`     | `string`                     | **Required**, 24-char hex ID of the company                                                |
| `gangLeaderId`  | `string`                     | **Required**, 24-char hex ID of the user who leads the gang                                |
| `gangMemberIds` | `string[]`                   | _Optional_, the other members, without the leader and without duplicates. Defaults to `[]` |
| `status`        | `"active" \| "inactive"`     | _Optional_, defaults to `active`                                                           |

```json
{
  "gangCode": "R-01",
  "type": "roofing",
  "companyId": "673f443b2fcf79db12a34567",
  "gangLeaderId": "673f443b2fcf79db12a34700",
  "gangMemberIds": ["673f443b2fcf79db12a34701"]
}
```

A new gang has everyone `present`. `totalMembers` counts the leader and the members, and `isUnderstaffed` is `false`.

### Success: `201`

```json
{
  "status": "success",
  "message": "Gang created successfully",
  "data": {
    "gang": {
      "id": "673f443b2fcf79db12a34800",
      "gangCode": "R-01",
      "type": "roofing",
      "gangLeader": {
        "coverStatus": "present",
        "coverReason": null,
        "coverStartDate": null,
        "coverEndDate": null,
        "userDetails": {
          "id": "673f443b2fcf79db12a34700",
          "fullName": "Sam Carter",
          "email": null,
          "employeeId": "4821",
          "role": "roofingOperative",
          "accountStatus": "active",
          "isInspector": false,
          "companyDetails": {
            "id": "673f443b2fcf79db12a34567",
            "registeredBusinessName": "Houston Group Roofing",
            "companyNumber": "12345678",
            "vatNumber": "GB 123 4567 89",
            "email": "info@houstongroup.co.uk",
            "phone": "+44 113 123 4567",
            "fullAddress": "Unit 4 Valley Road, Leeds, LS1 4DY",
            "status": "active",
            "createdAt": "2026-11-21T15:30:00.000Z",
            "updatedAt": "2026-11-21T15:30:00.000Z"
          }
        },
        "coverUserDetails": null
      },
      "gangMembers": [],
      "gangMemberChangeHistoryDetails": [],
      "totalMembers": 1,
      "isUnderstaffed": false,
      "status": "active",
      "createdAt": "2026-12-03T10:00:00.000Z",
      "updatedAt": "2026-12-03T10:00:00.000Z",
      "companyDetails": {
        "id": "673f443b2fcf79db12a34567",
        "registeredBusinessName": "Houston Group Roofing",
        "companyNumber": "12345678",
        "vatNumber": "GB 123 4567 89",
        "email": "info@houstongroup.co.uk",
        "phone": "+44 113 123 4567",
        "fullAddress": "Unit 4 Valley Road, Leeds, LS1 4DY",
        "status": "active",
        "createdAt": "2026-11-21T15:30:00.000Z",
        "updatedAt": "2026-11-21T15:30:00.000Z"
      }
    }
  }
}
```

Each entry of `gangMembers` has the same shape as `gangLeader`.

### Change history

Every endpoint that returns one gang (create, get by ID and the three updates) carries `gangMemberChangeHistoryDetails`, the gang's covers and absences, newest first. The gang list does not. It is `[]` until a cover or absence is saved.

```json
{
  "id": "673f443b2fcf79db12a34900",
  "kind": "temporaryCover",
  "position": "lead",
  "startDate": "2026-12-03T00:00:00.000Z",
  "endDate": "2026-12-10T00:00:00.000Z",
  "reason": "Annual leave",
  "createdAt": "2026-12-03T10:00:00.000Z",
  "updatedAt": "2026-12-03T10:00:00.000Z",
  "fromUserDetails": {},
  "toUserDetails": {},
  "changedByUserDetails": {}
}
```

The three `...Details` objects have the same shape as `userDetails` (shortened to `{}` above); `changedByUserDetails.role` can be any role. `toUserDetails` is `null` when nobody covers.

### Errors

Checked in this order.

| Code  | Message                                                                         | `data`                                    |
| ----- | ------------------------------------------------------------------------------- | ----------------------------------------- |
| `400` | `Validation failed`                                                             | `{ errors }`                              |
| `400` | `Roofing gang setting not found. Save it before creating a gang`                | `null`                                    |
| `400` | `Scaffolding gang setting not found. Save it before creating a gang`            | `null`                                    |
| `400` | `Gang has more people than max members per gang allows`                         | `{ totalMembers, maxMembersPerGang }`     |
| `400` | `Gang has fewer people than the understaffed threshold requires`                | `{ totalMembers, understaffedThreshold }` |
| `404` | `Company not found`                                                             | `null`                                    |
| `400` | `A gang with this code already exists for this gang type`                       | `null`                                    |
| `404` | `One or more users were not found`                                              | `{ userIds }`                             |
| `400` | `Only roofing operatives can be in a roofing gang. Wrong role: <users>`         | `{ users }`                               |
| `400` | `Only scaffolding operatives can be in a scaffolding gang. Wrong role: <users>` | `{ users }`                               |
| `400` | `All gang users must belong to this company. Other company: <users>`            | `{ users }`                               |
| `400` | `All gang users must have an active account. Inactive: <users>`                 | `{ users }`                               |

`<users>` lists every user with that problem, separated by commas, as `Full name (email or employee ID)`. `data.users` holds `id`, `fullName` and `employeeId` (`null` for users without one) of each:

```json
{
  "status": "fail",
  "message": "All gang users must have an active account. Inactive: Ali Khan (4821)",
  "data": {
    "users": [
      {
        "id": "673f443b2fcf79db12a34701",
        "fullName": "Ali Khan",
        "employeeId": "4821"
      }
    ]
  }
}
```

Validation messages: `Gang code is required`, `Invalid company ID format`, `Invalid user ID format`, `Duplicate gang member IDs are not allowed`, `The gang leader cannot also be a gang member`.

If two requests create the same gang code at the same moment, one gets `400 A record with this value already exists`.

---

## 4. Get All Gangs

`GET /api/v1/gangs`

### Query parameters

| Parameter   | Default     | Description                               |
| ----------- | ----------- | ----------------------------------------- |
| `page`      | `1`         | Page number (integer >= 1)                |
| `limit`     | `10`        | Records per page (1 to 100)               |
| `search`    | _(none)_    | Case-insensitive search on `gangCode`     |
| `type`      | _(none)_    | `roofing` or `scaffolding`                |
| `status`    | _(none)_    | `active` or `inactive`                    |
| `companyId` | _(none)_    | Filter by company (24-char hex ID)        |
| `sortBy`    | `createdAt` | `createdAt`, `gangCode` or `totalMembers` |
| `sortOrder` | `desc`      | `asc` or `desc` (newest first by default) |

### Success: `200`

Each gang has the same shape as in the create response.

```json
{
  "status": "success",
  "message": "Gangs retrieved successfully",
  "data": {
    "gangs": [],
    "pagination": {
      "page": 1,
      "limit": 10,
      "totalDocuments": 0,
      "totalPages": 0,
      "hasNextPage": false,
      "hasPrevPage": false
    }
  }
}
```

---

## 5. Get Gang Details

`GET /api/v1/gangs/:id`

### Success: `200`

`data.gang` has the same shape as in the create response. The message is `Gang retrieved successfully`.

### Errors

- `400 Validation failed`: `Invalid gang ID format`.
- `404 Gang not found`.

---

## 6. Update Gang Code and Status

`PATCH /api/v1/gangs/:id/code-and-status`

### Request body

At least one field is required.

| Field      | Type                     | Rules                                                      |
| ---------- | ------------------------ | ---------------------------------------------------------- |
| `gangCode` | `string`                 | _Optional_, non-empty. Unique among gangs of the same type |
| `status`   | `"active" \| "inactive"` | _Optional_                                                 |

No other field can be changed here. Sending the current value is allowed.

```json
{
  "gangCode": "R-02",
  "status": "inactive"
}
```

### Success: `200`

`data.gang` has the same shape as in the create response. The message is `Gang updated successfully`.

### Errors

| Code  | Message                                                                             | `data`       |
| ----- | ----------------------------------------------------------------------------------- | ------------ |
| `400` | `Validation failed`                                                                 | `{ errors }` |
| `404` | `Gang not found`                                                                    | `null`       |
| `400` | `A <type> gang with the code "<gangCode>" already exists. Choose another gang code` | `null`       |

Validation messages: `Invalid gang ID format`, `Gang code cannot be empty`, `At least one field must be provided for update`.

If two requests save the same gang code at the same moment, one gets `400 A record with this value already exists`.

---

## 7. Update Gang Leader Cover

`PATCH /api/v1/gangs/:id/leader-cover`

Sets whether the gang leader is present, covered or uncovered. The leader is never replaced. Each request replaces the leader's current state, ends the earlier absence in the gang's change history (end date set to today) and, for `covered` and `uncovered`, adds a new entry.

`totalMembers` and `isUnderstaffed` are worked out again: an `uncovered` leader is not counted, and the gang is understaffed when `totalMembers` is below `understaffedThreshold` of its gang setting. An understaffed gang is allowed.

### Request body

| Field            | Type                                    | `present`   | `covered`  | `uncovered` |
| ---------------- | --------------------------------------- | ----------- | ---------- | ----------- |
| `coverStatus`    | `"present" \| "covered" \| "uncovered"` | Required    | Required   | Required    |
| `coverUserId`    | `string`, 24-char hex ID                | Not allowed | Required   | Not allowed |
| `coverReason`    | `string`, non-empty                     | Not allowed | Required   | Required    |
| `coverStartDate` | `YYYY-MM-DD`                            | Not allowed | Required   | Required    |
| `coverEndDate`   | `YYYY-MM-DD`, today or later            | Not allowed | _Optional_ | _Optional_  |

Without `coverEndDate` the absence lasts until further notice. When both dates are sent, `coverStartDate` must be before `coverEndDate`. The cover person must be outside this gang (not the leader, a member, the leader's cover or any member's cover), have the role of the gang type, belong to the gang's company and have an active account.

```json
{
  "coverStatus": "covered",
  "coverUserId": "673f443b2fcf79db12a34702",
  "coverReason": "Annual leave",
  "coverStartDate": "2026-12-03",
  "coverEndDate": "2026-12-10"
}
```

```json
{
  "coverStatus": "uncovered",
  "coverReason": "Sick",
  "coverStartDate": "2026-12-03"
}
```

```json
{ "coverStatus": "present" }
```

The state does not change by itself when `coverEndDate` passes: send `present`.

### Success: `200`

`data.gang` has the same shape as in the create response, with the new `gangLeader` state. The message is `Gang leader cover updated successfully`.

### Errors

Checked in this order. `<user>` is `Full name (email or employee ID)`.

| Code  | Message                                                                                       | `data`       |
| ----- | --------------------------------------------------------------------------------------------- | ------------ |
| `400` | `Validation failed`                                                                           | `{ errors }` |
| `404` | `Gang not found`                                                                              | `null`       |
| `400` | `The leader of the <type> gang <gangCode> is already present, so there is no cover to remove` | `null`       |
| `400` | `The gang leader cannot cover themselves. Choose someone else`                                | `null`       |
| `404` | `The selected cover person was not found. Choose another user`                                | `null`       |
| `400` | `<user> is already a leader, member or a cover in this gang. Choose someone outside the gang` | `null`       |
| `400` | `<user> cannot cover the leader of a <type> gang. Choose one of the <type> operatives`        | `null`       |
| `400` | `<user> does not belong to <company>. Choose someone from that company`                       | `null`       |
| `400` | `<user> cannot cover because the account is inactive. Activate it or choose someone else`     | `null`       |
| `400` | `<Roofing or Scaffolding> gang setting not found. Save it before changing the leader cover`   | `null`       |

Validation messages: `Cover status must be present, covered or uncovered`, `Invalid gang ID format`, `Invalid user ID format`, `Cover reason is required`, `Cover start date must be a date in YYYY-MM-DD format`, `Cover start date must be before cover end date`, `Cover end date must be a date in YYYY-MM-DD format`, `Cover end date cannot be in the past. Choose today or a later date`.

---

## 8. Update Gang Member Cover

`PATCH /api/v1/gangs/:id/member-cover/:memberId`

Sets whether a gang member is present, covered or uncovered. `:memberId` is the `userDetails.id` of the member to update. The member is never replaced. Each request replaces the member's current state, ends the earlier absence in the gang's change history (end date set to today) and, for `covered` and `uncovered`, adds a new entry.

`totalMembers` and `isUnderstaffed` are recalculated: an `uncovered` member is not counted.

### Request body

Identical shape to the leader-cover body.

| Field            | Type                                    | `present`   | `covered`  | `uncovered` |
| ---------------- | --------------------------------------- | ----------- | ---------- | ----------- |
| `coverStatus`    | `"present" \| "covered" \| "uncovered"` | Required    | Required   | Required    |
| `coverUserId`    | `string`, 24-char hex ID                | Not allowed | Required   | Not allowed |
| `coverReason`    | `string`, non-empty                     | Not allowed | Required   | Required    |
| `coverStartDate` | `YYYY-MM-DD`                            | Not allowed | Required   | Required    |
| `coverEndDate`   | `YYYY-MM-DD`, today or later            | Not allowed | _Optional_ | _Optional_  |

Without `coverEndDate` the absence lasts until further notice. When both dates are sent, `coverStartDate` must be before `coverEndDate`. The cover person must be outside this gang (not the leader, a member, the leader's cover or any member's cover), have the role of the gang type, belong to the gang's company and have an active account.

```json
{
  "coverStatus": "covered",
  "coverUserId": "673f443b2fcf79db12a34703",
  "coverReason": "Annual leave",
  "coverStartDate": "2026-12-03",
  "coverEndDate": "2026-12-10"
}
```

```json
{
  "coverStatus": "uncovered",
  "coverReason": "Sick",
  "coverStartDate": "2026-12-03"
}
```

```json
{ "coverStatus": "present" }
```

### Success: `200`

`data.gang` has the same shape as in the create response, with the updated member's new state. The message is `Gang member cover updated successfully`.

### Errors

Checked in this order. `<user>` is `Full name (email or employee ID)`.

| Code  | Message                                                                                       | `data`       |
| ----- | --------------------------------------------------------------------------------------------- | ------------ |
| `400` | `Validation failed`                                                                           | `{ errors }` |
| `404` | `Gang not found`                                                                              | `null`       |
| `404` | `Member not found in this gang`                                                               | `null`       |
| `400` | `The member is already present, so there is no cover to remove`                               | `null`       |
| `400` | `A gang member cannot cover themselves. Choose someone else`                                  | `null`       |
| `404` | `The selected cover person was not found. Choose another user`                                | `null`       |
| `400` | `<user> is already a leader, member or a cover in this gang. Choose someone outside the gang` | `null`       |
| `400` | `<user> cannot cover a member of a <type> gang. Choose one of the <type> operatives`          | `null`       |
| `400` | `<user> does not belong to <company>. Choose someone from that company`                       | `null`       |
| `400` | `<user> cannot cover because the account is inactive. Activate it or choose someone else`     | `null`       |
| `400` | `<Roofing or Scaffolding> gang setting not found. Save it before changing the member cover`   | `null`       |

Validation messages: `Cover status must be present, covered or uncovered`, `Invalid gang ID format`, `Invalid member ID format`, `Invalid user ID format`, `Cover reason is required`, `Cover start date must be a date in YYYY-MM-DD format`, `Cover start date must be before cover end date`, `Cover end date must be a date in YYYY-MM-DD format`, `Cover end date cannot be in the past. Choose today or a later date`.

---

## 9. Delete Gang

`DELETE /api/v1/gangs/:id`

Permanently deletes a gang that no job assignment, job visit or change history entry uses. A gang that has ever had a cover or absence saved cannot be deleted; set it to `inactive` instead. No request body.

### Success: `200`

`data` is `null`. The message is `Gang deleted successfully`.

### Errors

- **400 Validation failed**: `Invalid gang ID format`.
- **400**: `The <type> gang <gangCode> cannot be deleted because it is used (job assignments: <n>, job visits: <n>, change history entries: <n>). Make the gang inactive instead`, with `data: { jobAssignments, jobVisits, gangHistories }`.
- **404**: `Gang not found`.

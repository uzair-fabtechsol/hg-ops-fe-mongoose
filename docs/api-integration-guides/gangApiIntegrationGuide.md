# Gang API Integration Guide

The frontend contract for the Gang APIs: creating roofing and scaffolding gangs, listing and reading them, changing their code or status, and recording when the leader or a member is absent and who covers them. Paths are relative to the backend origin (e.g. `http://localhost:5000`).

Base path: `/api/v1/gangs`

TypeScript types for every request and response are in [`src/response-types/gangResponseType.ts`](../../src/response-types/gangResponseType.ts). Copy that file into the frontend project as it is: it has no imports.

Related: the gang size limits come from the [Roofing](./roofingGangSettingApiIntegrationGuide.md) and [Scaffolding](./scaffoldingGangSettingApiIntegrationGuide.md) gang settings, and every cover change is recorded in the gang's [change history](#change-history).

---

## 1. General Rules

- **Response envelope.** Every response, success or error, has the shape `{ "status": "success" | "fail" | "error", "message": "...", "data": { ... } | null }`. `status` is `fail` for a `4xx` and `error` for a `5xx`.
- **Signed in, role-restricted.** Every gang endpoint needs the `accessToken` cookie, so send requests with credentials included (`fetch(url, { credentials: "include" })`). `administrator` can use every endpoint on gangs of both types. `roofingPlanner` can use every endpoint on **roofing gangs only**; on a scaffolding gang it gets `403 You do not have permission to work on scaffolding gangs`, and its list always returns roofing gangs only. `roofingOperative` can also read one gang (`GET /api/v1/gangs/:id`) and, only as the leader of that gang, change the cover of its members (`PATCH /api/v1/gangs/:id/member-cover/:memberId`). The roles of each endpoint are in the Endpoints table; any other role gets `403`. See the [Auth guide](./authApiIntegrationGuide.md) for sign-in, token rotation and inactive accounts.

  | Status | Message                                             | When                                                  |
  | ------ | --------------------------------------------------- | ----------------------------------------------------- |
  | `401`  | `You are not logged in. Please sign in to continue` | No `accessToken` cookie                               |
  | `401`  | `Invalid or expired access token`                   | Rotate the tokens, then retry once                    |
  | `401`  | `This account is inactive`                          | The account was deactivated; send the user to sign in |
  | `403`  | `You do not have permission to perform this action` | The user's role is not allowed on this endpoint       |

- **Origin check and rate limit.** As for every API: a request from an origin that is not allowed gets `403 Request origin is not allowed`, and all `/api` routes together allow 100 requests per IP per 30 minutes (`429`). Details in the [Auth guide](./authApiIntegrationGuide.md#1-general-rules).
- **Strict validation.** A missing, invalid or unknown field or query parameter returns `400 Validation failed`, with every problem in `data.errors[{ field, message }]`. `field` is `""` for an error about the whole body or query, such as an unknown field.
- **Request body.** Send `Content-Type: application/json`. Malformed JSON returns `400 Invalid JSON in request body`; a body over 10 kB returns `413 Request body is too large`.
- **IDs and dates.** Ids are 24-character hexadecimal strings under `_id`. Dates are ISO 8601 strings in UTC. Cover dates are calendar days: sent as `YYYY-MM-DD`, returned at `00:00` UTC (`2026-12-14T00:00:00.000Z`).
- **Looked-up records.** Ids are replaced by the records they point to: `companyDetails` instead of `companyId`, on the leader and each member, `userDetails` and `coverUserDetails` instead of `userId` and `coverUserId`, and in each change history entry, `fromUserDetails`, `toUserDetails` and `changedByUserDetails` instead of `fromUserId`, `toUserId` and `changedByUserId`. Read the ids from their `_id`.
- **Delete is guarded.** A gang that is used cannot be deleted; set its `status` to `inactive`. Members cannot be added or removed after creation yet.
- **Audit log.** Every successful create and update is recorded on the server (area `gangs`). This changes no request or response.

---

## 2. Endpoints Overview

| Method   | Endpoint                                   | Roles                                                                           | Description                                   |
| -------- | ------------------------------------------ | ------------------------------------------------------------------------------- | --------------------------------------------- |
| `POST`   | `/api/v1/gangs`                            | `administrator`, `roofingPlanner`                                               | Create a gang with its leader and members     |
| `GET`    | `/api/v1/gangs`                            | `administrator`, `roofingPlanner`                                               | List gangs, with search, filters and paging   |
| `GET`    | `/api/v1/gangs/:id`                        | `administrator`, `roofingPlanner`, `roofingOperative`                           | One gang                                      |
| `PATCH`  | `/api/v1/gangs/:id/code-and-status`        | `administrator`, `roofingPlanner`                                               | Change the gang code or status                |
| `PATCH`  | `/api/v1/gangs/:id/leader-cover`           | `administrator`, `roofingPlanner`                                               | Mark the leader present, covered or uncovered |
| `PATCH`  | `/api/v1/gangs/:id/member-cover/:memberId` | `administrator`, `roofingPlanner`, `roofingOperative` (leader of the gang only) | Mark a member present, covered or uncovered   |
| `DELETE` | `/api/v1/gangs/:id`                        | `administrator`, `roofingPlanner`                                               | Delete a gang                                 |

---

## 3. The Gang Record

Every endpoint returns gangs in this shape. The endpoints that return one gang (create, get by ID and the three updates) also carry `gangMemberChangeHistoryDetails`, the gang's [change history](#change-history); the gang list does not.

```json
{
  "_id": "6755c3e4e4b0a1b2c3d4e5f9",
  "gangCode": "SG-01",
  "type": "scaffolding",
  "gangLeader": {
    "coverStatus": "covered",
    "coverReason": "Annual leave",
    "coverStartDate": "2026-12-14T00:00:00.000Z",
    "coverEndDate": "2026-12-18T00:00:00.000Z",
    "userDetails": {
      "_id": "673f443b2fcf79db12a34569",
      "fullName": "Ali Khan",
      "email": null,
      "employeeId": "4821",
      "role": "scaffoldingOperative",
      "accountStatus": "active",
      "isInspector": true,
      "companyDetails": {
        "_id": "673f443b2fcf79db12a34561",
        "type": "scaffolding",
        "registeredBusinessName": "HG Scaffolding Ltd",
        "...": "..."
      }
    },
    "coverUserDetails": {
      "_id": "673f443b2fcf79db12a3456b",
      "fullName": "Sam Patel",
      "email": null,
      "employeeId": "3307",
      "role": "scaffoldingOperative",
      "accountStatus": "active",
      "isInspector": false,
      "companyDetails": {
        "_id": "673f443b2fcf79db12a34561",
        "type": "scaffolding",
        "registeredBusinessName": "HG Scaffolding Ltd",
        "...": "..."
      }
    }
  },
  "gangMembers": [
    {
      "coverStatus": "present",
      "coverReason": null,
      "coverStartDate": null,
      "coverEndDate": null,
      "userDetails": {
        "_id": "673f443b2fcf79db12a3456c",
        "fullName": "Tom Reid",
        "email": null,
        "employeeId": "5590",
        "role": "scaffoldingOperative",
        "accountStatus": "active",
        "isInspector": false,
        "companyDetails": {
          "_id": "673f443b2fcf79db12a34561",
          "type": "scaffolding",
          "registeredBusinessName": "HG Scaffolding Ltd",
          "...": "..."
        }
      },
      "coverUserDetails": null
    }
  ],
  "totalMembers": 2,
  "isUnderstaffed": false,
  "status": "active",
  "createdAt": "2026-12-08T10:00:00.000Z",
  "updatedAt": "2026-12-08T11:00:00.000Z",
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
  },
  "gangMemberChangeHistoryDetails": [{ "...": "see Change history below" }]
}
```

| Field                            | Type                     | Description                                                                                                       |
| -------------------------------- | ------------------------ | ----------------------------------------------------------------------------------------------------------------- |
| `_id`                            | `string`                 | The gang's id                                                                                                     |
| `gangCode`                       | `string`                 | Unique within the type: a roofing and a scaffolding gang can share a code                                         |
| `type`                           | `roofing \| scaffolding` | Fixed at creation. A roofing gang holds only `roofingOperative`s, a scaffolding gang only `scaffoldingOperative`s |
| `gangLeader`                     | assignment               | The designated leader and their cover state (below)                                                               |
| `gangMembers`                    | assignment[]             | The other members, never including the leader. May be empty                                                       |
| `totalMembers`                   | `number`                 | The leader and the members who are `present` or `covered`. `uncovered` people are not counted                     |
| `isUnderstaffed`                 | `boolean`                | `true` when `totalMembers` is below the gang setting's `understaffedThreshold`. Always `false` for a new gang     |
| `status`                         | `active \| inactive`     | Default `active`                                                                                                  |
| `companyDetails`                 | `object`                 | The gang's company                                                                                                |
| `gangMemberChangeHistoryDetails` | entry[]                  | Only when one gang is returned, not in the list. The gang's [change history](#change-history), newest first       |
| `createdAt`, `updatedAt`         | `string`                 | When it was created and last changed                                                                              |

**An assignment** (the leader, or one member):

| Field              | `present`           | `covered`                                  | `uncovered`         |
| ------------------ | ------------------- | ------------------------------------------ | ------------------- |
| `coverStatus`      | `present`           | `covered`                                  | `uncovered`         |
| `coverReason`      | `null`              | The reason                                 | The reason          |
| `coverStartDate`   | `null`              | First day away                             | First day away      |
| `coverEndDate`     | `null`              | Last day, or `null` (until further notice) | Last day, or `null` |
| `userDetails`      | The person (always) |                                            |                     |
| `coverUserDetails` | `null`              | The person covering                        | `null`              |

`userDetails` and `coverUserDetails` have `_id`, `fullName`, `email`, `employeeId`, `role`, `accountStatus`, `isInspector` and `companyDetails`: no secrets and no pay. A member's `userDetails._id` is the `:memberId` of the [member cover API](#8-mark-the-leader-or-a-member-present-covered-or-uncovered).

`totalMembers` and `isUnderstaffed` are worked out again at every cover change, with the current gang setting. The setting changing does not update gangs by itself.

### Change history

Every endpoint that returns one gang (create, get by ID and the three updates) carries `gangMemberChangeHistoryDetails`: every absence of the gang's leader or members and who covered it, newest first, all entries (no paging). The gang list does not carry it. It is `[]` until a cover or absence is saved.

```json
{
  "_id": "6755d4f5e4b0a1b2c3d4e600",
  "kind": "temporaryCover",
  "position": "lead",
  "startDate": "2026-12-14T00:00:00.000Z",
  "endDate": "2026-12-18T00:00:00.000Z",
  "reason": "Annual leave",
  "createdAt": "2026-12-08T11:00:00.000Z",
  "updatedAt": "2026-12-08T11:00:00.000Z",
  "fromUserDetails": { "...": "a person, as userDetails above" },
  "toUserDetails": { "...": "a person, as userDetails above" },
  "changedByUserDetails": { "...": "a person, as userDetails above" }
}
```

| Field                    | Type             | Description                                                                                                                                                      |
| ------------------------ | ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `_id`                    | `string`         | The entry's id                                                                                                                                                   |
| `kind`                   | `string`         | `temporaryCover` (absent, someone covers) or `uncoveredAbsence` (absent, nobody covers). `permanent` is reserved for permanent changes, which no API records yet |
| `position`               | `lead \| member` | Whether the leader or a member was absent                                                                                                                        |
| `startDate`              | `string`         | First day away, at `00:00` UTC                                                                                                                                   |
| `endDate`                | `string \| null` | Last day away, at `00:00` UTC; `null` means until further notice (see below)                                                                                     |
| `reason`                 | `string`         | The reason given                                                                                                                                                 |
| `fromUserDetails`        | `object \| null` | The person who was absent                                                                                                                                        |
| `toUserDetails`          | `object \| null` | The person who covered; `null` for `uncoveredAbsence`                                                                                                            |
| `changedByUserDetails`   | `object \| null` | The user who recorded the change, usually an `administrator` (whose `companyDetails` is `null`)                                                                  |
| `createdAt`, `updatedAt` | `string`         | When the entry was recorded and last changed                                                                                                                     |

The three people have the same fields as `userDetails`: no secrets and no pay. `toUserDetails` is `null` when nobody covered; the other two are `null` only if the user no longer exists. The entry's `gangId` is not sent.

**How entries are written.** Every cover change of the leader or a member ([section 8](#8-mark-the-leader-or-a-member-present-covered-or-uncovered)):

1. **Ends** that person's open entry, if any: an entry with no `endDate`, or one ending after today, gets `endDate` set to today (UTC). Its `updatedAt` changes.
2. **Adds** a new entry when the new state is `covered` (`temporaryCover`) or `uncovered` (`uncoveredAbsence`). Marking someone `present` adds nothing.

So an entry's `endDate` can be earlier than planned, when the person came back or the cover changed. If an absence planned for the future is changed before it starts, its `endDate` (today) can even be before its `startDate`.

---

## 4. Create a Gang

`POST /api/v1/gangs`

The gang setting of the type must be saved first. Everyone starts `present`.

### Request body

| Field           | Required | Rules                                                                      |
| --------------- | -------- | -------------------------------------------------------------------------- |
| `gangCode`      | Yes      | Not empty (trimmed); not used by another gang of the same type             |
| `type`          | Yes      | `roofing` or `scaffolding`                                                 |
| `companyId`     | Yes      | A company's `_id`                                                          |
| `gangLeaderId`  | Yes      | A user's `_id`                                                             |
| `gangMemberIds` | No       | An array of users' `_id`s; default `[]`. No duplicates, and not the leader |
| `status`        | No       | `active` (default) or `inactive`                                           |

The leader and every member must be an **active** user, with the role of the gang type (`roofingOperative` or `scaffoldingOperative`), in the **same company** as the gang. The same person can be in several gangs. Together, the leader and members must number at least the setting's `understaffedThreshold` and at most its `maxMembersPerGang`.

```json
{
  "gangCode": "SG-01",
  "type": "scaffolding",
  "companyId": "673f443b2fcf79db12a34561",
  "gangLeaderId": "673f443b2fcf79db12a34569",
  "gangMemberIds": ["673f443b2fcf79db12a3456c"]
}
```

### Success: `201`

The message is `Gang created successfully`; `data.gang` is the new gang (section 3), with `totalMembers` equal to the number of people, `isUnderstaffed: false` and `gangMemberChangeHistoryDetails: []`.

### Errors

The body is validated first. Then the checks run in this order, and only the first problem is reported: gang setting, size, company, gang code, then the users (missing, role, company, active).

| Status | Message                                                                                        | `data`                                                         |
| ------ | ---------------------------------------------------------------------------------------------- | -------------------------------------------------------------- |
| `403`  | `You do not have permission to work on scaffolding gangs`                                      | A `roofingPlanner` sends `type: "scaffolding"`                 |
| `400`  | `Validation failed`                                                                            | `{ errors }`, see below                                        |
| `400`  | `Roofing gang setting not found. Save it before creating a gang` (or `Scaffolding ...`)        | `null`                                                         |
| `400`  | `Gang has more people than max members per gang allows`                                        | `{ totalMembers, maxMembersPerGang }`                          |
| `400`  | `Gang has fewer people than the understaffed threshold requires`                               | `{ totalMembers, understaffedThreshold }`                      |
| `404`  | `Company not found`                                                                            | `null`                                                         |
| `400`  | `A gang with this code already exists for this gang type`                                      | `null`                                                         |
| `404`  | `One or more users were not found`                                                             | `{ userIds }`: the ids that match no user                      |
| `400`  | `Only scaffolding operatives can be in a scaffolding gang. Wrong role: <users>` (or `roofing`) | `{ users }`                                                    |
| `400`  | `All gang users must belong to this company. Other company: <users>`                           | `{ users }`                                                    |
| `400`  | `All gang users must have an active account. Inactive: <users>`                                | `{ users }`                                                    |
| `400`  | `A record with this value already exists`                                                      | Rare: another request created the same code at the same moment |

`<users>` names each user as `Full Name (employee ID)`, and `data.users` lists them:

```json
{
  "status": "fail",
  "message": "All gang users must have an active account. Inactive: Tom Reid (5590)",
  "data": {
    "users": [
      {
        "_id": "673f443b2fcf79db12a3456c",
        "fullName": "Tom Reid",
        "employeeId": "5590"
      }
    ]
  }
}
```

Field messages:

| Field                               | Message                                                                                                                                       |
| ----------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| `gangCode`                          | `Gang code is required` (empty)                                                                                                               |
| `type`                              | `Invalid option: expected one of "roofing"\|"scaffolding"`                                                                                    |
| `companyId`                         | `Invalid company ID format`                                                                                                                   |
| `gangLeaderId`, `gangMemberIds.<n>` | `Invalid user ID format`                                                                                                                      |
| `gangMemberIds`                     | `Duplicate gang member IDs are not allowed`, `The gang leader cannot also be a gang member`, `Invalid input: expected array, received string` |
| `status`                            | `Invalid option: expected one of "active"\|"inactive"`                                                                                        |
| any required field                  | `Invalid input: expected string, received undefined` (left out)                                                                               |
| `""`                                | `Unrecognized key: "<name>"` (an unknown field)                                                                                               |

---

## 5. List Gangs

`GET /api/v1/gangs`

### Query parameters

All are optional.

| Parameter   | Type                     | Default     | Description                                                                                                                                          |
| ----------- | ------------------------ | ----------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| `search`    | `string`                 | none        | Case-insensitive; matches part of `gangCode`. Special characters match literally. Leave it out rather than sending it empty: `search=` returns `400` |
| `type`      | `roofing \| scaffolding` | none        | Only gangs of this type                                                                                                                              |
| `status`    | `active \| inactive`     | none        | Only gangs with this status                                                                                                                          |
| `companyId` | `string`                 | none        | A company's `_id`: only its gangs                                                                                                                    |
| `page`      | integer `>= 1`           | `1`         | Page number                                                                                                                                          |
| `limit`     | integer `1` to `100`     | `10`        | Gangs per page                                                                                                                                       |
| `sortBy`    | `string`                 | `createdAt` | `createdAt`, `gangCode` or `totalMembers`                                                                                                            |
| `sortOrder` | `asc \| desc`            | `desc`      | `desc` is newest first                                                                                                                               |

Example: `GET /api/v1/gangs?type=scaffolding&status=active&sortBy=gangCode&sortOrder=asc`

Filters and the search combine (all must match). Gangs with the same `sortBy` value keep a stable order across pages.

### Success: `200`

```json
{
  "status": "success",
  "message": "Gangs retrieved successfully",
  "data": {
    "gangs": [{ "...": "gangs, section 3" }],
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

The gangs in the list have no `gangMemberChangeHistoryDetails`: read one gang for its history.

No match is not an error: `gangs` is `[]` and `totalDocuments` is `0`. A `page` past the last one also returns an empty `gangs`, with the real totals.

### Errors

`403 You do not have permission to work on scaffolding gangs`: a `roofingPlanner` sends `type=scaffolding`. Without `type`, a `roofingPlanner` gets roofing gangs only.

`400 Validation failed`: an empty `search`, an unknown `type` or `status`, `Invalid company ID format`, a `page` or `limit` outside its range (`Too big: expected number to be <=100`), an unknown `sortBy` or `sortOrder`, or an unknown parameter.

---

## 6. One Gang

`GET /api/v1/gangs/:id`

### Success: `200`

```json
{
  "status": "success",
  "message": "Gang retrieved successfully",
  "data": { "gang": { "...": "the gang with its change history, section 3" } }
}
```

### Errors

| Status | Message                                                   | When                                                          |
| ------ | --------------------------------------------------------- | ------------------------------------------------------------- |
| `400`  | `Validation failed`                                       | `:id` is not a 24-character hex id (`Invalid gang ID format`) |
| `404`  | `Gang not found`                                          | No gang has this id                                           |
| `403`  | `You do not have permission to work on scaffolding gangs` | A `roofingPlanner` reads a scaffolding gang                   |

---

## 7. Change the Code or Status

`PATCH /api/v1/gangs/:id/code-and-status`

Only `gangCode` and `status` can change here; send at least one. The type, company and people cannot.

```json
{ "gangCode": "SG-02", "status": "inactive" }
```

| Field      | Rules                                                          |
| ---------- | -------------------------------------------------------------- |
| `gangCode` | Not empty (trimmed); not used by another gang of the same type |
| `status`   | `active` or `inactive`                                         |

### Success: `200`

The message is `Gang updated successfully`; `data.gang` is the whole updated gang (section 3). Sending the gang's own current code is fine.

### Errors

| Status | Message                                                                                            | When                                                                                                                                                                                            |
| ------ | -------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `400`  | `Validation failed`                                                                                | `Invalid gang ID format`, `Gang code cannot be empty`, an unknown `status`, `At least one field must be provided for update` (empty body), or another field such as `type` (`Unrecognized key`) |
| `404`  | `Gang not found`                                                                                   | No gang has this id                                                                                                                                                                             |
| `403`  | `You do not have permission to work on scaffolding gangs`                                          | A `roofingPlanner` updates a scaffolding gang                                                                                                                                                   |
| `400`  | `A scaffolding gang with the code "SG-02" already exists. Choose another gang code` (or `roofing`) | Another gang of the same type has the code                                                                                                                                                      |
| `400`  | `A record with this value already exists`                                                          | Rare: another request took the code at the same moment                                                                                                                                          |

---

## 8. Mark the Leader or a Member Present, Covered or Uncovered

`PATCH /api/v1/gangs/:id/leader-cover`

`PATCH /api/v1/gangs/:id/member-cover/:memberId`

A `roofingOperative` can use only the member endpoint, and only on a gang they lead (`gangLeader.userDetails._id` is their own id); otherwise `403 Only the leader of this gang can change the cover of its members`. The leader endpoint stays with `administrator` and `roofingPlanner`.

Both take the same body. The leader endpoint changes `gangLeader`; the member endpoint changes the member whose `userDetails._id` is `:memberId`.

### Request body

Send exactly one of these three shapes, chosen by `coverStatus`. A field that is not part of the shape returns `400` (e.g. `coverUserId` with `uncovered`).

**Covered:** absent, and someone covers.

```json
{
  "coverStatus": "covered",
  "coverUserId": "673f443b2fcf79db12a3456b",
  "coverReason": "Annual leave",
  "coverStartDate": "2026-12-14",
  "coverEndDate": "2026-12-18"
}
```

**Uncovered:** absent, and nobody covers. The person is no longer counted in `totalMembers`, which can make the gang understaffed.

```json
{
  "coverStatus": "uncovered",
  "coverReason": "Sick",
  "coverStartDate": "2026-12-08"
}
```

**Present:** back at work; ends the cover.

```json
{ "coverStatus": "present" }
```

| Field            | Covered  | Uncovered   | Rules                                                                                      |
| ---------------- | -------- | ----------- | ------------------------------------------------------------------------------------------ |
| `coverUserId`    | Required | Not allowed | A user's `_id` (see the cover person rules below)                                          |
| `coverReason`    | Required | Required    | Not empty                                                                                  |
| `coverStartDate` | Required | Required    | `YYYY-MM-DD`; may be in the past                                                           |
| `coverEndDate`   | Optional | Optional    | `YYYY-MM-DD`, today (UTC) or later, after `coverStartDate`. Left out: until further notice |

**The cover person** must be an active user with the role of the gang type, in the gang's company, and not already a leader, member or cover in **this** gang (so nobody is counted twice). They may be in other gangs. A person cannot cover themselves.

Sending `covered` again for someone already covered replaces the cover. The current cover person is "already a cover in this gang", so to keep the same person with new dates, mark the absentee `present` first, then `covered` again.

### What else happens

- `totalMembers` and `isUnderstaffed` are worked out again with the current gang setting.
- The [change history](#change-history) is updated: the person's open absence entry (if any) ends today, and a new entry is added for `covered` (kind `temporaryCover`) or `uncovered` (kind `uncoveredAbsence`). The gang and its history are saved together: either both change or neither does. The returned gang's `gangMemberChangeHistoryDetails` already includes the change.

### Success: `200`

The message is `Gang leader cover updated successfully` or `Gang member cover updated successfully`; `data.gang` is the whole updated gang (section 3).

### Errors

The body is validated first. Then the checks run in the order of the table, and only the first problem is reported.

| Status | Message                                                                                                                                         | When                                                             |
| ------ | ----------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| `400`  | `Validation failed`                                                                                                                             | See the field messages below                                     |
| `404`  | `Gang not found`                                                                                                                                | No gang has this id                                              |
| `403`  | `You do not have permission to work on scaffolding gangs`                                                                                       | A `roofingPlanner` changes the cover of a scaffolding gang       |
| `403`  | `Only the leader of this gang can change the cover of its members`                                                                              | A `roofingOperative` who is not the leader of this gang          |
| `404`  | `Member not found in this gang`                                                                                                                 | Member: `:memberId` is not a member (the leader is not a member) |
| `400`  | `The leader of the scaffolding gang SG-01 is already present, so there is no cover to remove`                                                   | Leader: `present` sent, and the leader is present                |
| `400`  | `The member is already present, so there is no cover to remove`                                                                                 | Member: `present` sent, and the member is present                |
| `400`  | `The gang leader cannot cover themselves. Choose someone else`                                                                                  | Leader: `coverUserId` is the leader                              |
| `400`  | `A gang member cannot cover themselves. Choose someone else`                                                                                    | Member: `coverUserId` is the member                              |
| `404`  | `The selected cover person was not found. Choose another user`                                                                                  | No user has `coverUserId`                                        |
| `400`  | `<user> is already a leader, member or a cover in this gang. Choose someone outside the gang`                                                   | The cover person is in this gang                                 |
| `400`  | `<user> cannot cover the leader of a scaffolding gang. Choose one of the scaffolding operatives` (`a member` for the member API)                | Wrong role                                                       |
| `400`  | `<user> does not belong to HG Scaffolding Ltd. Choose someone from that company`                                                                | Another company                                                  |
| `400`  | `<user> cannot cover because the account is inactive. Activate it or choose someone else`                                                       | Inactive cover person                                            |
| `400`  | `Scaffolding gang setting not found. Save it before changing the leader cover` (`member cover` for the member API, `Roofing` for roofing gangs) | No gang setting of this type                                     |
| `409`  | `The gang was changed by another request. Please try again`                                                                                     | The gang changed between reading and saving; reload and retry    |

`<user>` is `Full Name (employee ID)`.

Field messages:

| Field                       | Message                                                                                                                    |
| --------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| `id`, `memberId` (the path) | `Invalid gang ID format`, `Invalid member ID format`                                                                       |
| `coverStatus`               | `Cover status must be present, covered or uncovered`                                                                       |
| `coverUserId`               | `Invalid user ID format`                                                                                                   |
| `coverReason`               | `Cover reason is required`                                                                                                 |
| `coverStartDate`            | `Cover start date must be a date in YYYY-MM-DD format`, `Cover start date must be before cover end date`                   |
| `coverEndDate`              | `Cover end date must be a date in YYYY-MM-DD format`, `Cover end date cannot be in the past. Choose today or a later date` |
| any required field          | `Invalid input: expected string, received undefined` (left out)                                                            |
| `""`                        | `Unrecognized key: "<name>"` (a field not allowed for the `coverStatus`)                                                   |

## Delete Gang

`DELETE /api/v1/gangs/:id`

Permanently deletes a gang that no job assignment, job visit or change history entry uses. A gang that has ever had a cover or absence saved cannot be deleted; set it to `inactive` instead. No request body.

Success is `200` `Gang deleted successfully` with `data: null`.

| Status | Message                                                                                                                                                                | When                                                                                                                        |
| ------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `400`  | `Validation failed`                                                                                                                                                    | `Invalid gang ID format`                                                                                                    |
| `400`  | `The <type> gang <gangCode> cannot be deleted because it is used (job assignments: <n>, job visits: <n>, change history entries: <n>). Make the gang inactive instead` | The gang is used; `data` holds `jobAssignments`, `jobVisits` and `gangHistories`                                            |
| `400`  | `The roofing gang <gangCode> cannot be deleted because the van <name> is assigned to it. Remove the gang from the van first`                                           | A van is assigned to the gang; an administrator removes it with `PATCH /api/v1/vans/:id` and `gangId: null`                 |
| `400`  | `This gang cannot be changed while a timer is running on its visit <n> on <date>. Complete that visit first`, `data.ongoingJobVisitId`                                 | Any gang change (code/status, leader or member cover) or delete, while a visit of this gang has a timer that is not stopped |
| `404`  | `Gang not found`                                                                                                                                                       | No gang has this id                                                                                                         |
| `403`  | `You do not have permission to work on scaffolding gangs`                                                                                                              | A `roofingPlanner` deletes a scaffolding gang                                                                               |

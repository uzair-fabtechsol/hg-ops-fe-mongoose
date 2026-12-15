# Scaffolding Gang Setting API Integration Guide

The frontend contract for the Scaffolding Gang Setting APIs. There is **one** scaffolding gang setting for the whole system: the size limits every scaffolding gang must fit. Paths are relative to the backend origin (e.g. `http://localhost:5000`).

Base path: `/api/v1/scaffolding-gang-settings`

TypeScript types for every request and response are in [`src/response-types/scaffoldingGangSettingResponseType.ts`](../../src/response-types/scaffoldingGangSettingResponseType.ts). Copy that file into the frontend project as it is: it has no imports.

The [Roofing Gang Setting API](./roofingGangSettingApiIntegrationGuide.md) works the same way for roofing gangs.

---

## 1. General Rules

- **Response envelope.** Every response, success or error, has the shape `{ "status": "success" | "fail" | "error", "message": "...", "data": { ... } | null }`. `status` is `fail` for a `4xx` and `error` for a `5xx`.
- **Signed in.** Every endpoint needs the `accessToken` cookie, so send requests with credentials included (`fetch(url, { credentials: "include" })`). Any signed-in user can **read** the setting; only an `administrator` can **save or update** it (`403` otherwise). See the [Auth guide](./authApiIntegrationGuide.md) for sign-in, token rotation and inactive accounts.

  | Status | Message                                             | When                                                   |
  | ------ | --------------------------------------------------- | ------------------------------------------------------ |
  | `401`  | `You are not logged in. Please sign in to continue` | No `accessToken` cookie                                |
  | `401`  | `Invalid or expired access token`                   | Rotate the tokens, then retry once                     |
  | `401`  | `This account is inactive`                          | The account was deactivated; send the user to sign in  |
  | `403`  | `You do not have permission to perform this action` | Save or update by a user who is not an `administrator` |

- **Origin check and rate limit.** As for every API: a request from an origin that is not allowed gets `403 Request origin is not allowed`, and all `/api` routes together allow 100 requests per IP per 30 minutes (`429`). Details in the [Auth guide](./authApiIntegrationGuide.md#1-general-rules).
- **Strict validation.** A missing, invalid or unknown field returns `400 Validation failed`, with every problem in `data.errors[{ field, message }]`. `field` is `""` for an error about the whole body, such as an unknown field or an empty update.
- **Request body.** Send `Content-Type: application/json`. Malformed JSON returns `400 Invalid JSON in request body`.
- **No `:id`.** There is only one setting, so no path takes an id, and it cannot be deleted.
- **Audit log.** A successful save or update is recorded on the server (area `scaffoldingGangSettings`). This changes no request or response.

---

## 2. Endpoints Overview

| Method  | Endpoint                            | Who                | Description                                                     |
| ------- | ----------------------------------- | ------------------ | --------------------------------------------------------------- |
| `POST`  | `/api/v1/scaffolding-gang-settings` | Administrators     | Save the setting: create it, or replace its values if it exists |
| `GET`   | `/api/v1/scaffolding-gang-settings` | Any signed-in user | Read the setting, or `data: null` if none is saved yet          |
| `PATCH` | `/api/v1/scaffolding-gang-settings` | Administrators     | Change one or both values of the saved setting                  |

---

## 3. The Setting

```json
{
  "_id": "6755b2d3e4b0a1b2c3d4e5f8",
  "maxMembersPerGang": 5,
  "understaffedThreshold": 3,
  "createdAt": "2026-12-08T10:00:00.000Z",
  "updatedAt": "2026-12-08T10:00:00.000Z"
}
```

| Field                    | Type     | Description                                                                                                              |
| ------------------------ | -------- | ------------------------------------------------------------------------------------------------------------------------ |
| `_id`                    | `string` | The setting's id                                                                                                         |
| `maxMembersPerGang`      | `number` | The most people a scaffolding gang can have, the **leader included**. Whole number `>= 1`                                |
| `understaffedThreshold`  | `number` | A scaffolding gang with fewer people than this is understaffed. Whole number `>= 1`, never more than `maxMembersPerGang` |
| `createdAt`, `updatedAt` | `string` | ISO 8601 date-time strings in UTC                                                                                        |

How gangs use it (see the [Gang guide](./gangApiIntegrationGuide.md)):

- A scaffolding gang can only be created once this setting is saved, and with between `understaffedThreshold` and `maxMembersPerGang` people.
- After a cover change, a gang counts the leader and the members who are present or covered (not the uncovered ones). With fewer people than `understaffedThreshold`, its `isUnderstaffed` is `true`.
- Changing the setting does not change existing gangs: each gang is checked again at its next cover change.

---

## 4. Save the Setting

`POST /api/v1/scaffolding-gang-settings`

Creates the setting, or, if it already exists, **replaces both values** (a field left out goes back to its default of `1`). To change one value and keep the other, use [Update](#6-update-the-setting).

### Request body

| Field                   | Required | Rules                                                               |
| ----------------------- | -------- | ------------------------------------------------------------------- |
| `maxMembersPerGang`     | No       | Whole number `>= 1`; default `1`                                    |
| `understaffedThreshold` | No       | Whole number `>= 1`; default `1`; not more than `maxMembersPerGang` |

```json
{ "maxMembersPerGang": 5, "understaffedThreshold": 3 }
```

### Success: `200`

```json
{
  "status": "success",
  "message": "Scaffolding gang setting saved successfully",
  "data": {
    "scaffoldingGangSetting": {
      "_id": "6755b2d3e4b0a1b2c3d4e5f8",
      "maxMembersPerGang": 5,
      "understaffedThreshold": 3,
      "createdAt": "2026-12-08T10:00:00.000Z",
      "updatedAt": "2026-12-08T10:00:00.000Z"
    }
  }
}
```

The status is `200` whether the setting was created or replaced.

### Errors

`400 Validation failed`, with these field messages:

| Field                   | Message                                                                                                                                                         |
| ----------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `maxMembersPerGang`     | `Max members per gang must be a whole number` (also for a string or `null`), `Max members per gang must be at least 1`                                          |
| `understaffedThreshold` | `Understaffed threshold must be a whole number`, `Understaffed threshold must be at least 1`, `Understaffed threshold cannot be more than max members per gang` |
| `""`                    | `Unrecognized key: "<name>"` (an unknown field)                                                                                                                 |

---

## 5. Read the Setting

`GET /api/v1/scaffolding-gang-settings`

No body or parameters.

### Success: `200`

```json
{
  "status": "success",
  "message": "Scaffolding gang setting retrieved successfully",
  "data": {
    "scaffoldingGangSetting": {
      "_id": "6755b2d3e4b0a1b2c3d4e5f8",
      "maxMembersPerGang": 5,
      "understaffedThreshold": 3,
      "createdAt": "2026-12-08T10:00:00.000Z",
      "updatedAt": "2026-12-08T10:00:00.000Z"
    }
  }
}
```

Nothing saved yet is **not an error**: the status is still `200`, with `data: null` and another message. Check `data` before reading it.

```json
{
  "status": "success",
  "message": "No scaffolding gang setting has been saved yet",
  "data": null
}
```

Only the general errors of section 1 can occur.

---

## 6. Update the Setting

`PATCH /api/v1/scaffolding-gang-settings`

Changes the values sent, at least one, and keeps the other.

```json
{ "understaffedThreshold": 2 }
```

| Field                   | Rules               |
| ----------------------- | ------------------- |
| `maxMembersPerGang`     | Whole number `>= 1` |
| `understaffedThreshold` | Whole number `>= 1` |

After the update, `understaffedThreshold` must not be more than `maxMembersPerGang`. When only one value is sent, it is compared with the saved value of the other.

### Success: `200`

The message is `Scaffolding gang setting updated successfully`, and `data.scaffoldingGangSetting` is the whole updated setting, as in [Save](#4-save-the-setting).

### Errors

| Status | Message                                                                         | When                                                                                            |
| ------ | ------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| `400`  | `Validation failed`                                                             | The field messages of Save; `Send at least one field to update` (`field: ""`) for an empty body |
| `404`  | `Scaffolding gang setting not found`                                            | Nothing saved yet: save it first                                                                |
| `400`  | `Understaffed threshold cannot be more than max members per gang`               | Only one value was sent, and with the saved other value the threshold would exceed the max      |
| `409`  | `The scaffolding gang setting was changed by another request. Please try again` | Another update saved at the same moment; reload and retry                                       |

When both values are sent and the threshold is more than the max, the error is a `Validation failed`. When only one is sent, it is a plain `400` whose `data` has the values the setting would have had:

```json
{
  "status": "fail",
  "message": "Understaffed threshold cannot be more than max members per gang",
  "data": { "understaffedThreshold": 3, "maxMembersPerGang": 2 }
}
```

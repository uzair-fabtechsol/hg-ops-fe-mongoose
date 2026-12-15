# Scaffolding Gang Setting API Integration Guide

Frontend contract for the Scaffolding Gang Setting APIs. Paths are relative to the backend origin (e.g. `http://localhost:5000`).

Base path: `/api/v1/scaffolding-gang-settings`

TypeScript definitions are in [`src/response-types/scaffoldingGangSettingResponseType.ts`](../../src/response-types/scaffoldingGangSettingResponseType.ts). Copy that file into your frontend project.

## General Rules

- **Response envelope**: `{ "status": "success" | "fail" | "error", "message": string, "data": object | null }`.
- **Content-Type**: `application/json`.
- **Authentication**: all endpoints require the `accessToken` cookie. `401` if missing or expired, or if the account is inactive (see the Auth API).
- **Permissions**: signed-in users can read the setting; only administrators can save or update it.
- **Origin check and rate limit**: same as the Auth API.
- **Audit log**: successful saves and updates are recorded on the server. Reads and failed requests are not. This changes no request or response.
- **One document only**: the database holds at most one scaffolding gang setting. The endpoints need no ID. It stores `maxMembersPerGang`, the number of people a scaffolding gang can have (the leader included), and `understaffedThreshold`, the number below which a scaffolding gang is understaffed (a gang with fewer members than this is understaffed). Both values are read from the database and no limit is fixed in the code. `understaffedThreshold` can never be more than `maxMembersPerGang`.
- **Used by gangs**: creating a scaffolding gang needs this setting, and the leader and members together must be from `understaffedThreshold` to `maxMembersPerGang` (see the Gang API). Updating the setting is not blocked and does not change existing gangs.

## Endpoints

| Method  | Endpoint                            | Description                                                              |
| ------- | ----------------------------------- | ------------------------------------------------------------------------ |
| `POST`  | `/api/v1/scaffolding-gang-settings` | Save the setting: creates it, or replaces its value (administrator only) |
| `GET`   | `/api/v1/scaffolding-gang-settings` | Retrieve the setting                                                     |
| `PATCH` | `/api/v1/scaffolding-gang-settings` | Update the setting (administrator only)                                  |

## Save Scaffolding Gang Setting

`POST /api/v1/scaffolding-gang-settings`

Creates the setting when none exists. When one already exists, no second document is created; its value is replaced.

### Request body

| Field                   | Type     | Rules                                                                                        |
| ----------------------- | -------- | -------------------------------------------------------------------------------------------- |
| `maxMembersPerGang`     | `number` | _Optional_, whole number of at least 1, defaults to `1`                                      |
| `understaffedThreshold` | `number` | _Optional_, whole number of at least 1, defaults to `1`, never more than `maxMembersPerGang` |

```json
{
  "maxMembersPerGang": 5,
  "understaffedThreshold": 2
}
```

### Success: `200`

```json
{
  "status": "success",
  "message": "Scaffolding gang setting saved successfully",
  "data": {
    "scaffoldingGangSetting": {
      "id": "673f443b2fcf79db12a34910",
      "maxMembersPerGang": 5,
      "understaffedThreshold": 2,
      "createdAt": "2026-12-02T10:00:00.000Z",
      "updatedAt": "2026-12-02T10:00:00.000Z"
    }
  }
}
```

### Errors

- **400 Validation failed**: `maxMembersPerGang` or `understaffedThreshold` is not a whole number, below 1 or above 2147483647, `understaffedThreshold` is more than `maxMembersPerGang`, or an undocumented field is sent.

## Get Scaffolding Gang Setting

`GET /api/v1/scaffolding-gang-settings`

Returns the setting in the same shape as Save Scaffolding Gang Setting, with the message `Scaffolding gang setting retrieved successfully`.

### Nothing saved yet: `200`

Before the first save there is no setting. This is not an error, so the response is `200` with `data` set to `null`:

```json
{
  "status": "success",
  "message": "No scaffolding gang setting has been saved yet",
  "data": null
}
```

## Update Scaffolding Gang Setting

`PATCH /api/v1/scaffolding-gang-settings`

### Request body

| Field                   | Type     | Rules                                  |
| ----------------------- | -------- | -------------------------------------- |
| `maxMembersPerGang`     | `number` | _Optional_, whole number of at least 1 |
| `understaffedThreshold` | `number` | _Optional_, whole number of at least 1 |

At least one of the two fields is required. A sent field is compared with the saved value of the other, so `understaffedThreshold` can never end up more than `maxMembersPerGang`.

```json
{
  "maxMembersPerGang": 3,
  "understaffedThreshold": 2
}
```

### Success: `200`

Returns the updated setting in the same shape as Save Scaffolding Gang Setting, with the message `Scaffolding gang setting updated successfully`.

### Errors

- **400 Validation failed**: no field sent, an invalid `maxMembersPerGang` or `understaffedThreshold`, both sent with the threshold above the max, or undocumented fields.
- **400 Threshold above max**: only one field is sent and, with the saved value of the other, `understaffedThreshold` would be more than `maxMembersPerGang`. Message `Understaffed threshold cannot be more than max members per gang`, with `data` as `{ "understaffedThreshold": number, "maxMembersPerGang": number }` (the values the update would have produced).
- **404**: `Scaffolding gang setting not found`.

# Auth API Integration Guide

The frontend contract for the Auth APIs: sign-in, token rotation, logout, the current user and administrator signup. Paths are relative to the backend origin (e.g. `http://localhost:5000`).

Base path: `/api/v1/auth`

TypeScript types for every request and response are in [`src/response-types/authResponseType.ts`](../../src/response-types/authResponseType.ts). Copy that file into the frontend project as it is: it has no imports.

---

## 1. General Rules

- **Response envelope.** Every response, success or error, has this shape:

  ```json
  { "status": "success" | "fail" | "error", "message": "...", "data": { ... } | null }
  ```

  `status` is `fail` for a `4xx` and `error` for a `5xx`. `data` is an object with named keys or `null`, never a bare array or value.

- **Cookies, not tokens in the body.** Sign-in and rotation set the `accessToken` and `refreshToken` cookies. They are `HttpOnly`, so JavaScript cannot read them. Send every request with credentials included (`fetch(url, { credentials: "include" })`, or `withCredentials: true` in axios), or the cookies are neither stored nor sent.
- **Origin check.** Every request except `GET /health` must carry an `Origin` (or `Referer`) header from the backend's allowed list (the frontend URL). Browsers send it on their own. Any other origin, or neither header, gets `403 Request origin is not allowed`, without CORS headers, so the browser shows a CORS error. API tools such as Postman must set `Origin` by hand.
- **Rate limit.** All `/api` routes together allow 100 requests per IP per 30 minutes, failed ones included. Over the limit: `429 Too many requests from this IP, please try again in 30 minutes`. The `RateLimit` and `RateLimit-Policy` response headers show the remaining quota.
- **Strict validation.** Bodies are validated before anything else. A missing, invalid or unknown field returns `400 Validation failed` with every problem listed:

  ```json
  {
    "status": "fail",
    "message": "Validation failed",
    "data": {
      "errors": [
        { "field": "email", "message": "Please provide a valid email address" },
        { "field": "", "message": "Unrecognized key: \"name\"" }
      ]
    }
  }
  ```

  `field` is `""` for an error about the whole body, such as an unknown field.

- **Request body.** Send `Content-Type: application/json`. Malformed JSON returns `400 Invalid JSON in request body`; a body over 10 kB returns `413 Request body is too large`.
- **IDs and dates.** Ids are 24-character hexadecimal strings under `_id`. Dates are ISO 8601 strings in UTC (e.g. `2026-12-08T10:00:00.000Z`).
- **Looked-up records.** A user's company is returned as `companyDetails`, and `companyId` is then left out. Read the company id from `companyDetails._id`.
- **Audit log.** A successful sign-in and a logout that ends a session are recorded on the server. This changes no request or response.

---

## 2. Endpoints Overview

| Method | Endpoint                    | Signed in? | Description                                                         |
| ------ | --------------------------- | ---------- | ------------------------------------------------------------------- |
| `POST` | `/api/v1/auth/signin`       | No         | Sign in; sets both cookies and returns the user with their company  |
| `POST` | `/api/v1/auth/rotate-token` | No         | Exchange the `refreshToken` cookie for a new access + refresh token |
| `POST` | `/api/v1/auth/logout`       | No         | Revoke the refresh token and clear both cookies                     |
| `GET`  | `/api/v1/auth/me`           | Yes        | Return the signed-in user with their company, gang and leader flag  |

---

## 3. Create an Administrator

`POST /api/v1/auth/signup/admin` is **disabled**: calling it returns `404`. Do not build a screen for it.

---

## 4. Sign In

`POST /api/v1/auth/signin`

One endpoint, four sign-in methods. Send `role` with **exactly one** set of credentials. `role` must be the account's own role: a wrong role fails with the same `401` as a wrong credential, even when the credentials are right, so the real role is never revealed.

### Office roles: email + password

Roles: `administrator`, `director`, `roofingPlanner`, `scaffOpsController`, `accounts`.

| Field      | Type     | Rules                         |
| ---------- | -------- | ----------------------------- |
| `role`     | `string` | The account's role            |
| `email`    | `string` | Valid email, case-insensitive |
| `password` | `string` | Not empty                     |

```json
{
  "role": "administrator",
  "email": "admin@example.com",
  "password": "aszx1234"
}
```

### Roofing tablet: gang code + leader ID + leader PIN

Role: `roofingOperative`. There is one tablet per gang, and only the gang's leader signs in to it. A roofing operative can no longer sign in with an employee ID and PIN alone: that returns `400`.

| Field        | Type     | Rules                                                |
| ------------ | -------- | ---------------------------------------------------- |
| `role`       | `string` | `roofingOperative`                                   |
| `gangCode`   | `string` | Not empty, as saved on the gang (for example `R-01`) |
| `employeeId` | `string` | Exactly 4 digits                                     |
| `pin`        | `string` | Exactly 4 digits                                     |

```json
{
  "role": "roofingOperative",
  "gangCode": "R-01",
  "employeeId": "4821",
  "pin": "0573"
}
```

The server checks all three together. The gang must be an active roofing gang. The user must lead it today: the gang's regular leader always does, and the person covering the leader does while the cover lasts (from the cover start date through the cover end date, or with no end date). Both can sign in during a cover, and both act for the same gang. A wrong gang code, a user who is not the leader of that gang, an inactive account or gang, and a wrong PIN all return the same `401`, so nothing shows which part was wrong. There is no lockout after repeated wrong PINs yet; only the general rate limit applies.

The session carries the gang. Rotating the tokens keeps it, and fails with `401` when the gang is inactive or the user no longer leads it. A roofing operative session that has no gang (from before this sign-in) fails with `401`: sign in again.

### Field roles: employee ID + PIN

Roles: `scaffoldingOperative`, `opsLeaderPreSurveys`.

| Field        | Type     | Rules              |
| ------------ | -------- | ------------------ |
| `role`       | `string` | The account's role |
| `employeeId` | `string` | Exactly 4 digits   |
| `pin`        | `string` | Exactly 4 digits   |

```json
{ "role": "scaffoldingOperative", "employeeId": "4821", "pin": "0573" }
```

Send both as strings, so leading zeros are kept.

### Wallboard: access code

Role: `wallboard`. There is only one wallboard account.

| Field        | Type     | Rules       |
| ------------ | -------- | ----------- |
| `role`       | `string` | `wallboard` |
| `accessCode` | `string` | Not empty   |

```json
{ "role": "wallboard", "accessCode": "ACCESS_CODE_HERE" }
```

### Success: `200`

The response is the same for all four methods. `gang` and `isGangLeader` are filled only for the roofing tablet sign-in: for every other method `gang` is `null` and `isGangLeader` is `false`.

```json
{
  "status": "success",
  "message": "Signed in successfully",
  "data": {
    "user": {
      "_id": "673f443b2fcf79db12a34568",
      "fullName": "Jane Planner",
      "email": "jane.planner@example.com",
      "employeeId": null,
      "accountStatus": "active",
      "role": "roofingPlanner",
      "isInspector": false,
      "createdAt": "2026-11-21T15:30:00.000Z",
      "updatedAt": "2026-12-08T10:00:00.000Z",
      "companyDetails": {
        "_id": "673f443b2fcf79db12a34560",
        "registeredBusinessName": "Houston Group Roofing Ltd",
        "companyNumber": "12345678",
        "vatNumber": null,
        "email": "info@houstongroup.co.uk",
        "phone": null,
        "fullAddress": "Unit 4 Valley Road, Leeds, LS1 4DY",
        "status": "active",
        "createdAt": "2026-11-21T15:30:00.000Z",
        "updatedAt": "2026-11-21T15:30:00.000Z"
      }
    }
  }
}
```

- `gang` is `{ _id, gangCode, type, status }`. `isGangLeader` is `true` when the user leads that gang today (as the regular leader or the cover).
- `companyDetails` is `null` for `administrator`, `director`, `accounts` and `wallboard`.
- `email` is `null` for field roles and the wallboard; `employeeId` is `null` for every role except field roles.
- Secrets (password, PIN, access code, refresh token) are never returned. Pay (`hourlyRateInPence`, `hourlyRateHistory`) is not returned either, because operatives must never see it.

The tokens arrive as `Set-Cookie` headers, not in the body:

| Cookie         | Lifetime                                | Flags                                                                        |
| -------------- | --------------------------------------- | ---------------------------------------------------------------------------- |
| `accessToken`  | Short; set by `ACCESS_TOKEN_EXPIRES_IN` | `HttpOnly`; production: `SameSite=None; Secure`; development: `SameSite=Lax` |
| `refreshToken` | Long; set by `REFRESH_TOKEN_EXPIRES_IN` | `HttpOnly`; production: `SameSite=None; Secure`; development: `SameSite=Lax` |

A user has **one session at a time**. Signing in again (e.g. on another device) replaces the stored refresh token, so the earlier session can no longer rotate. If the earlier session tries anyway, the server treats it as a reused token and ends the session altogether (see section 5): both devices must then sign in again.

### Errors

| Status | Message                               | When                                                                                                           |
| ------ | ------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| `400`  | `Validation failed`                   | See the field messages below                                                                                   |
| `401`  | `Invalid email or password`           | Office: unknown email, wrong password or wrong role                                                            |
| `401`  | `Invalid employee ID or PIN`          | Field: unknown employee ID, wrong PIN or wrong role                                                            |
| `401`  | `Invalid gang code, leader ID or PIN` | Roofing tablet: unknown or inactive gang, user not the leader of it, inactive account, unknown ID or wrong PIN |
| `401`  | `Invalid access code`                 | Wallboard: wrong access code or wrong role                                                                     |
| `403`  | `This account is inactive`            | The credentials are right, but an administrator deactivated the account                                        |

Field messages: `Please provide a valid email address`, `Password is required`, `Employee ID must be 4 digits`, `PIN must be 4 digits`, `Access code is required`, and, for any other mix of fields, `Gang code is required`, and, for any other mix of fields (including a roofing operative without `gangCode`, or `gangCode` with another role), `Send exactly one of: email + password, employeeId + pin, gangCode + employeeId + pin, or accessCode. A roofingOperative signs in with gangCode + employeeId + pin` (with `field: ""`).

---

## 5. Rotate the Tokens

`POST /api/v1/auth/rotate-token`

No request body. The browser sends the `refreshToken` cookie. On success both cookies are replaced, and the old refresh token stops working.

Call it when a signed-in request fails with `401 Invalid or expired access token`, then retry that request once. If rotation fails too, send the user to the sign-in screen.

### Success: `200`

```json
{ "status": "success", "message": "Tokens rotated successfully", "data": null }
```

### Errors

| Status | Message                            | When                                                                                                                                                                      |
| ------ | ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `401`  | `Refresh token is missing`         | No `refreshToken` cookie                                                                                                                                                  |
| `401`  | `Invalid or expired refresh token` | Bad or expired token, the account is inactive or deleted, the token was already used or replaced, or a tablet session whose gang is inactive or no longer led by the user |

Each refresh token works **once**:

- Presenting an already replaced token is treated as possible theft: the session is ended and the user must sign in again.
- If two requests rotate with the same token at the same moment, one succeeds and the other gets `401`. Make sure the frontend rotates only once at a time (e.g. share one pending rotation between requests).

---

## 6. Log Out

`POST /api/v1/auth/logout`

No request body. The browser sends the `refreshToken` cookie. The server revokes that refresh token and clears both cookies.

### Success: `200`

```json
{ "status": "success", "message": "Logged out successfully", "data": null }
```

Logout never fails for the user: it returns `200` and clears the cookies even when the refresh token is missing, expired or already revoked. Only the general errors can occur (`403` origin, `429` rate limit).

The access token already issued is not stored on the server, so it stays valid until it expires. The cookie is cleared, so the browser no longer sends it.

---

## 7. Inactive Accounts

Every endpoint that needs a signed-in user checks, on each request, that the account is still active. If an administrator has deactivated it (or deleted it), the request is not carried out. The server ends the session (revokes the refresh token and clears both cookies) and responds:

```json
{ "status": "fail", "message": "This account is inactive", "data": null }
```

The status is `401`. Send the user to the sign-in screen: rotating the token will not work.

A role change, by contrast, applies only once the current access token expires and a new one is issued, because the role travels in the token.

---

## 8. Current User

`GET /api/v1/auth/me`

No body or parameters. Returns the signed-in user, for any role, with the gang the session acts for and whether the user leads it (`gang` is `null` and `isGangLeader` is `false` when the session has no gang). Use it to restore the session when the app loads. The browser sends the `accessToken` cookie.

### Success: `200`

```json
{
  "status": "success",
  "message": "Current user retrieved successfully",
  "data": {
    "user": {
      "_id": "673f443b2fcf79db12a34569",
      "fullName": "Ali Khan",
      "email": null,
      "employeeId": "4821",
      "accountStatus": "active",
      "role": "scaffoldingOperative",
      "isInspector": true,
      "createdAt": "2026-11-21T15:30:00.000Z",
      "updatedAt": "2026-12-08T10:00:00.000Z",
      "companyDetails": {
        "_id": "673f443b2fcf79db12a34561",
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
    },
    "gang": null,
    "isGangLeader": false
  }
}
```

For a roofing tablet session, `gang` is `{ "_id": "...", "gangCode": "R-01", "type": "roofing", "status": "active" }` and `isGangLeader` is `true`.

The user has the same shape as in [Sign In](#4-sign-in): no secrets and no pay.

### Errors

| Status | Message                                             | When                                               |
| ------ | --------------------------------------------------- | -------------------------------------------------- |
| `401`  | `You are not logged in. Please sign in to continue` | No `accessToken` cookie                            |
| `401`  | `Invalid or expired access token`                   | Rotate the tokens (section 5), then retry once     |
| `401`  | `This account is inactive`                          | The account was deactivated or deleted (section 7) |

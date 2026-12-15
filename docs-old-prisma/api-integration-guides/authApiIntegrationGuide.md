# Auth API Integration Guide

Frontend contract for the Auth APIs. Paths are relative to the backend origin (e.g. `http://localhost:5000`).

Base path: `/api/v1/auth`

TypeScript definitions are in [`src/response-types/authResponseType.ts`](../../src/response-types/authResponseType.ts). Copy that file into your frontend project.

---

## 1. General Rules

- **Response envelope**: `{ "status": "success" | "fail" | "error", "message": string, "data": object | null }`.
- **Strict validation**: undocumented body fields return `400 Validation failed` (with `data.errors[{ field, message }]`).
- **Content-Type**: `application/json`.
- **Looked-up records**: sign-in and current user return `companyDetails` and do not send `companyId`. Read the company id from `companyDetails.id`.
- **Origin check**: every request except the [health check](./healthApiIntegrationGuide.md) must carry an `Origin` (or `Referer`) header equal to the configured frontend URL. Requests from any other origin, or with neither header, fail with `403 Request origin is not allowed`. API tools must set the `Origin` header manually.
- **Rate limit**: all `/api` routes together allow 100 requests per 30 minutes per IP (`429` when exceeded, with a `Retry-After` header). The error message currently says "try again in an hour".
- **Audit log**: a successful sign-in and a logout that ends a session are recorded on the server. Failed sign-ins and token rotation are not. This changes no request or response.

---

## 2. Endpoints Overview

| Method | Endpoint                    | Description                                                        |
| ------ | --------------------------- | ------------------------------------------------------------------ |
| `POST` | `/api/v1/auth/signup/admin` | Create an administrator                                            |
| `POST` | `/api/v1/auth/signin`       | Sign in, receive both tokens and the user with their company       |
| `POST` | `/api/v1/auth/rotate-token` | Exchange the refresh token cookie for a new access + refresh token |
| `POST` | `/api/v1/auth/logout`       | Revoke the refresh token and clear the auth cookies                |
| `GET`  | `/api/v1/auth/me`           | Return the signed-in user with their company                       |

---

## 3. Sign In

`POST /api/v1/auth/signin`

One endpoint, three sign-in methods by role. Send `role` with **exactly one** of these credential sets (a missing or invalid `role`, any other mix or an unknown field returns `400 Validation failed`). The response and cookies are the same for all three.

`role` must be the account's own role. If it is not, the sign-in fails with the same `401` as a wrong credential, even when the credentials are correct.

### Office roles

Roles: `administrator`, `director`, `roofingPlanner`, `scaffOpsController`, `accounts`.

| Field      | Type       | Rules                          |
| ---------- | ---------- | ------------------------------ |
| `role`     | `UserRole` | Required, the account's role   |
| `email`    | `string`   | Valid email (case-insensitive) |
| `password` | `string`   | Required, non-empty            |

```json
{
  "role": "administrator",
  "email": "admin@example.com",
  "password": "aszx1234"
}
```

### Field roles

Roles: `roofingOperative`, `scaffoldingOperative`, `opsLeaderPreSurveys`.

| Field        | Type       | Rules                        |
| ------------ | ---------- | ---------------------------- |
| `role`       | `UserRole` | Required, the account's role |
| `employeeId` | `string`   | Exactly 4 digits             |
| `pin`        | `string`   | Exactly 4 digits             |

```json
{ "role": "roofingOperative", "employeeId": "1234", "pin": "5678" }
```

### Wallboard

Role: `wallboard`.

| Field        | Type       | Rules                 |
| ------------ | ---------- | --------------------- |
| `role`       | `UserRole` | Required, `wallboard` |
| `accessCode` | `string`   | Required, non-empty   |

```json
{ "role": "wallboard", "accessCode": "ACCESS_CODE_HERE" }
```

### Success: `200`

```json
{
  "status": "success",
  "message": "Signed in successfully",
  "data": {
    "user": {
      "id": "673f443b2fcf79db12a34567",
      "fullName": "System Administrator",
      "email": "admin@example.com",
      "employeeId": null,
      "accountStatus": "active",
      "role": "administrator",
      "isInspector": false,
      "createdAt": "2026-11-21T15:30:00.000Z",
      "updatedAt": "2026-11-23T10:00:00.000Z",
      "companyDetails": null
    }
  }
}
```

`companyDetails` is the user's company, with the same fields as in [Current User](#7-current-user). It is `null` for `administrator`, `director`, `accounts` and `wallboard`.

Secret hashes (password, PIN, access code, refresh token) are never returned. The user's `hourlyRateInPence` and `hourlyRateHistory` are not returned either, because operatives must never see pay. Tokens are not in the body; they arrive as `Set-Cookie` headers:

| Cookie         | Lifetime                   | Flags                                                                        |
| -------------- | -------------------------- | ---------------------------------------------------------------------------- |
| `accessToken`  | `ACCESS_TOKEN_EXPIRES_IN`  | `HttpOnly`; production: `SameSite=None; Secure`, development: `SameSite=Lax` |
| `refreshToken` | `REFRESH_TOKEN_EXPIRES_IN` | `HttpOnly`; production: `SameSite=None; Secure`, development: `SameSite=Lax` |

JavaScript cannot read these cookies. The frontend must send requests with credentials (`fetch(..., { credentials: "include" })`). Token payload: `{ userId, role }`. Signing in again replaces the stored refresh token.

### Errors

| Status | Message                      | When                                                |
| ------ | ---------------------------- | --------------------------------------------------- |
| `400`  | `Validation failed`          | Missing/invalid fields or unknown fields            |
| `401`  | `Invalid email or password`  | Office: unknown email, wrong password or wrong role |
| `401`  | `Invalid employee ID or PIN` | Field: unknown employee ID, wrong PIN or wrong role |
| `401`  | `Invalid access code`        | Wallboard: wrong access code or wrong role          |
| `403`  | `This account is inactive`   | `accountStatus` is `inactive`                       |
| `429`  | rate limit message           | Too many requests                                   |

---

## 4. Rotate Tokens

`POST /api/v1/auth/rotate-token`

No request body. The browser sends the `refreshToken` cookie (call with credentials included). On success both cookies are replaced with a new `accessToken` and a new `refreshToken`, and the old refresh token stops working.

### Success: `200`

```json
{
  "status": "success",
  "message": "Tokens rotated successfully",
  "data": null
}
```

### Errors

| Status | Message                            | When                                                                                        |
| ------ | ---------------------------------- | ------------------------------------------------------------------------------------------- |
| `401`  | `Refresh token is missing`         | No `refreshToken` cookie                                                                    |
| `401`  | `Invalid or expired refresh token` | Bad signature, expired, user inactive or deleted, or the token is not the latest one issued |
| `403`  | `Request origin is not allowed`    | Origin is not the frontend URL                                                              |

Each refresh token can be used once. If an old (already replaced) token is presented, the session is revoked and the user must sign in again. Two simultaneous requests with the same token: one succeeds, the other gets `401`.

---

## 5. Logout

`POST /api/v1/auth/logout`

No request body. The browser sends the `refreshToken` cookie (call with credentials included). The server revokes that refresh token and clears both the `accessToken` and `refreshToken` cookies.

### Success: `200`

```json
{
  "status": "success",
  "message": "Logged out successfully",
  "data": null
}
```

Logout is idempotent: it returns `200` and clears the cookies even when the refresh token is missing, expired or already revoked. Possible errors are `403 Request origin is not allowed` and `429` (rate limit).

Note: the access token already issued stays valid until it expires (`ACCESS_TOKEN_EXPIRES_IN`), because access tokens are not stored on the server. A deactivated account is the exception, see below.

---

## 6. Inactive Accounts

Every endpoint that requires sign-in also checks that the account is still active. If it has been deactivated, the request is not performed, the server logs the session out (revokes the refresh token and clears both cookies) and responds:

```json
{ "status": "fail", "message": "This account is inactive", "data": null }
```

The status is `401`. Send the user to the sign-in screen: rotating the token will not work.

---

## 7. Current User

`GET /api/v1/auth/me`

No request body or parameters. Returns the signed-in user, for any role. Use it to restore the session when the app loads. The browser sends the `accessToken` cookie (call with credentials included). It counts towards the rate limit.

### Success: `200`

```json
{
  "status": "success",
  "message": "Current user retrieved successfully",
  "data": {
    "user": {
      "id": "673f443b2fcf79db12a34568",
      "fullName": "Jane Planner",
      "email": "jane.planner@example.com",
      "employeeId": null,
      "accountStatus": "active",
      "role": "roofingPlanner",
      "isInspector": false,
      "createdAt": "2026-11-21T15:30:00.000Z",
      "updatedAt": "2026-11-23T10:00:00.000Z",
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
      }
    }
  }
}
```

`companyDetails` is `null` for `administrator`, `director`, `accounts` and `wallboard`. Secret hashes, `hourlyRateInPence` and `hourlyRateHistory` are never returned.

### Errors

| Status | Message                                             | When                                |
| ------ | --------------------------------------------------- | ----------------------------------- |
| `401`  | `You are not logged in. Please sign in to continue` | No `accessToken` cookie             |
| `401`  | `Invalid or expired access token`                   | Call rotate token, then retry once  |
| `401`  | `This account is inactive`                          | The account is inactive (see above) |
| `403`  | `Request origin is not allowed`                     | Origin is not the frontend URL      |
| `429`  | rate limit message                                  | Too many requests                   |

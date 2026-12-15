# Health API Integration Guide

The contract for the health check, used by uptime monitors, the hosting platform and the frontend to see whether the backend is running. The path is relative to the backend origin (e.g. `http://localhost:5000`).

TypeScript types are in [`src/response-types/healthResponseType.ts`](../../src/response-types/healthResponseType.ts). Copy that file into the frontend project as it is: it has no imports.

---

## 1. Endpoint

| Method | Endpoint  | Description                  |
| ------ | --------- | ---------------------------- |
| `GET`  | `/health` | Report that the server is up |

Unlike every other API, it is **not under `/api/v1`**, and it is open to any caller:

- No sign-in and no cookies.
- No `Origin` (or `Referer`) header needed: the origin check does not apply.
- Not rate limited.
- It reads no input, so a query string or body is ignored.

---

## 2. Check the Server

`GET /health`

### Success: `200`

```json
{ "status": "success", "message": "Server is healthy", "data": null }
```

A `200` means the server is running and answering requests. It does not test the database: the server only starts once the database is connected, but a later database outage is not reported here.

### Errors

None of its own. If the server is down or unreachable, the request fails with a network error or a status from the hosting platform (e.g. `502`), not a JSON response from this API.

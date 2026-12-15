# Health API Integration Guide

Contract for the health check, used by browsers and uptime monitors. Paths are relative to the backend origin (e.g. `http://localhost:5000`).

TypeScript definitions are in [`src/response-types/healthResponseType.ts`](../../src/response-types/healthResponseType.ts).

---

## 1. General Rules

- **Response envelope**: `{ "status": "success" | "fail" | "error", "message": string, "data": object | null }`.
- **Authentication**: none.
- **Origin check**: not applied. No `Origin` or `Referer` header is needed.
- **CORS**: a browser page can read the response only from an allowed origin.
- **Rate limit**: not applied.

---

## 2. Health Check

`GET /health`

It takes no parameters or body. It reports that the server is running. It does **not** check the database, email or any other service.

### Success: `200`

```json
{
  "status": "success",
  "message": "Server is healthy",
  "data": null
}
```

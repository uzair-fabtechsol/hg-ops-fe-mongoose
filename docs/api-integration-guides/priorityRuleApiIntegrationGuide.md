# Priority Rule API Integration Guide

The frontend contract for the Priority Rule APIs. A priority rule says how urgent a job is, with the number of days it should be done in. Paths are relative to the backend origin (e.g. `http://localhost:5000`).

Base path: `/api/v1/priority-rules`

TypeScript types for every request and response are in [`src/response-types/priorityRuleResponseType.ts`](../../src/response-types/priorityRuleResponseType.ts). Copy that file into the frontend project as it is: it has no imports.

## 1. General Rules

- **Response envelope.** Every response has the shape `{ "status": "success" | "fail" | "error", "message": "...", "data": { ... } | null }`.
- **Signed in.** Every endpoint needs the `accessToken` cookie, so send requests with credentials included. Any signed-in user can read; only an `administrator` can create, update or delete (`403 You do not have permission to perform this action`). The `401` messages are in the [Auth guide](./authApiIntegrationGuide.md).
- **Origin check and rate limit.** As for every API: `403 Request origin is not allowed`, and `429` after 100 `/api` requests per IP per 30 minutes.
- **Strict validation.** A missing, invalid or unknown field or query parameter returns `400 Validation failed`, with every problem in `data.errors[{ field, message }]`.

## 2. Endpoints

| Method   | Endpoint                     | Who                |
| -------- | ---------------------------- | ------------------ |
| `POST`   | `/api/v1/priority-rules`     | Administrators     |
| `GET`    | `/api/v1/priority-rules`     | Any signed-in user |
| `GET`    | `/api/v1/priority-rules/:id` | Any signed-in user |
| `PATCH`  | `/api/v1/priority-rules/:id` | Administrators     |
| `DELETE` | `/api/v1/priority-rules/:id` | Administrators     |

## 3. Create a Rule

`POST /api/v1/priority-rules`

| Field         | Required | Rules                                                                          |
| ------------- | -------- | ------------------------------------------------------------------------------ |
| `title`       | Yes      | Not empty after trimming. Not unique                                           |
| `description` | Yes      | Not empty after trimming                                                       |
| `targetDays`  | Yes      | A whole number from 1 to 2147483647, sent as a JSON number (`"3"` is rejected) |

```json
{
  "title": "Emergency",
  "description": "Make the roof safe within one day",
  "targetDays": 1
}
```

Success, `201`:

```json
{
  "status": "success",
  "message": "Priority rule created successfully",
  "data": {
    "priorityRule": {
      "_id": "6755e5a6e4b0a1b2c3d4e800",
      "title": "Emergency",
      "description": "Make the roof safe within one day",
      "targetDays": 1,
      "createdAt": "2026-12-10T10:00:00.000Z",
      "updatedAt": "2026-12-10T10:00:00.000Z"
    }
  }
}
```

Field messages of `400 Validation failed`:

| Field         | Message                                                      |
| ------------- | ------------------------------------------------------------ |
| `title`       | `Title is required`                                          |
| `description` | `Description is required`                                    |
| `targetDays`  | `Target days must be at least 1`, `Target days is too large` |

A field that is left out or has the wrong type gets an `Invalid input: ...` message, and an unknown field gets `Unrecognized key: "<name>"` with `field: ""`.

## 4. List Rules

`GET /api/v1/priority-rules`

All query parameters are optional.

| Parameter    | Default     | Description                                                                                   |
| ------------ | ----------- | --------------------------------------------------------------------------------------------- |
| `search`     | none        | Case-insensitive; part of `title` or `description`. Leave it out rather than sending it empty |
| `targetDays` | none        | Only rules with exactly this number of days (whole number, 1 or more)                         |
| `page`       | `1`         | Page number                                                                                   |
| `limit`      | `10`        | 1 to 100                                                                                      |
| `sortBy`     | `createdAt` | `createdAt`, `title` or `targetDays`                                                          |
| `sortOrder`  | `desc`      | `asc` or `desc`                                                                               |

For a dropdown with the most urgent rule first: `?sortBy=targetDays&sortOrder=asc&limit=100`.

Success, `200`:

```json
{
  "status": "success",
  "message": "Priority rules retrieved successfully",
  "data": {
    "priorityRules": [
      {
        "_id": "6755e5a6e4b0a1b2c3d4e800",
        "title": "Emergency",
        "description": "Make the roof safe within one day",
        "targetDays": 1,
        "createdAt": "2026-12-10T10:00:00.000Z",
        "updatedAt": "2026-12-10T10:00:00.000Z"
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

No match returns `priorityRules: []`.

## 5. One Rule

`GET /api/v1/priority-rules/:id`

Success is `200` `Priority rule retrieved successfully` with `data.priorityRule`, shaped as above.

| Status | Message                   | When                                                |
| ------ | ------------------------- | --------------------------------------------------- |
| `400`  | `Validation failed`       | Badly formed id (`Invalid priority rule ID format`) |
| `404`  | `Priority rule not found` | No rule has this id                                 |

## 6. Update a Rule

`PATCH /api/v1/priority-rules/:id`

Send at least one of `title`, `description` and `targetDays`, with the rules of Create. A rule used by jobs can be changed.

Success is `200` `Priority rule updated successfully` with the whole rule in `data.priorityRule`.

| Status | Message                   | When                                                                                           |
| ------ | ------------------------- | ---------------------------------------------------------------------------------------------- |
| `400`  | `Validation failed`       | Invalid or unknown field; an empty body gives `At least one field must be provided for update` |
| `404`  | `Priority rule not found` | No rule has this id                                                                            |

## 7. Delete a Rule

`DELETE /api/v1/priority-rules/:id`

No body. Success is `200` `Priority rule deleted successfully` with `data: null`. Confirm with the user first.

| Status | Message                                                                                                           | When                                     |
| ------ | ----------------------------------------------------------------------------------------------------------------- | ---------------------------------------- |
| `400`  | `The priority rule "<title>" cannot be deleted because <n> job(s) use it. Give those jobs another priority first` | Jobs use it; `data.jobs` holds the count |
| `404`  | `Priority rule not found`                                                                                         | No rule has this id                      |

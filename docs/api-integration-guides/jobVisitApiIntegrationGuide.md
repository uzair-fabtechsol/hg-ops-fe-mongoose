# Job Visit API Integration Guide

A job visit is one trip by a gang to a job's address. A job can have several visits. The planner creates, lists, changes and deletes planned visits here; the gang leader starts, works and completes them. Base path: `/api/v1/job-visits`. Types are in [`jobVisitResponseType.ts`](../../src/response-types/jobVisitResponseType.ts).

## 1. General Rules

- Every response is `{ status, message, data }`.
- **Signed in**, with the `accessToken` cookie (send credentials). Every endpoint is for roofing planners only, except the list (`GET /api/v1/job-visits`) and the details (`GET /api/v1/job-visits/:id`), which roofing operatives can also call, and the timer endpoints (`POST /api/v1/job-visits/:id/timers/start`, `pause` and `resume` for everyone at once, and `POST /api/v1/job-visits/:id/timers/:userId/pause`, `resume` and `left-early` for one person) the photo upload URLs (`POST /api/v1/job-visits/:id/risk-assessments/:riskAssessmentId/photo-upload-urls`) the answer update (`PATCH /api/v1/job-visits/:id/risk-assessments/:riskAssessmentId/answer`), the before photos (`POST /api/v1/job-visits/:id/before-photos/photo-upload-urls`, `POST`, `GET` and `DELETE /api/v1/job-visits/:id/before-photos`), the after photos (`POST /api/v1/job-visits/:id/after-photos/photo-upload-urls`, `POST`, `GET` and `DELETE /api/v1/job-visits/:id/after-photos`), the summary (`POST`, `GET`, `PATCH` and `DELETE /api/v1/job-visits/:id/summary`), and the leader notes (`POST /api/v1/job-visits/:id/leader-notes` and `POST /api/v1/job-visits/:id/leader-notes/image-upload-urls`, `PATCH` and `DELETE /api/v1/job-visits/:id/leader-notes/:leaderNoteId`), and the SOR quantity (`PATCH /api/v1/job-visits/:id/sor-lines/:lineId`), which only the roofing operative who leads the visit's gang can call. The SOR line list (`GET /api/v1/job-visits/:id/sor-lines`) is for planners and that leader, and the list of SOR lines not on the visit (`GET /api/v1/job-visits/:id/sor-lines/available`) is for that leader only, as is adding extra SOR lines (`POST /api/v1/job-visits/:id/sor-lines`). Completing a visit (`POST /api/v1/job-visits/:id/complete`) is also for that leader only. The history (`GET /api/v1/job-visits/:id/history`, section 26) is for planners and that leader. Every other role, `administrator` included, gets `403`. `401` and `403` messages are in the [Auth guide](./authApiIntegrationGuide.md), as are the origin check and rate limit.
- An invalid or unknown field or parameter returns `400 Validation failed` with `data.errors[{ field, message }]`. `status`, `jobVisitType`, `visitNumber` and `gangId` are not fields you can send: a new visit is always `planned`, the server sets the number, and the visit uses the job's gang.
- **Looked-up records.** A visit carries `jobDetails` and `gangDetails` instead of `jobId` and `gangId`. The ids are `jobDetails._id` and `gangDetails._id`.
- **Arrival at the field.** After starting the timers the gang travels to the site. Until the leader submits the arrival (section 24), `arrivedAtFieldAt` is `null` and no work can be recorded on the visit. After arriving, the safety questions come first, then the before photos (section 24).
- **Audit log.** Every successful create, update, delete and timer change is recorded on the server (area `jobVisits`). This changes no request or response.
- **Visit history.** Every change of a visit is also saved in the visit's history (section 26). This changes no other request or response.

## 2. Endpoints

| Method   | Endpoint                                                                            | Success                                                                                      |
| -------- | ----------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| `POST`   | `/api/v1/job-visits`                                                                | `201 Job visit created successfully`, `data.jobVisit`                                        |
| `GET`    | `/api/v1/job-visits`                                                                | `200 Job visits retrieved successfully`, `data.jobVisits`, `data.pagination`                 |
| `GET`    | `/api/v1/job-visits/:id`                                                            | `200 Job visit retrieved successfully`, `data.jobVisit`                                      |
| `PATCH`  | `/api/v1/job-visits/:id`                                                            | `200 Job visit updated successfully`, `data.jobVisit`                                        |
| `DELETE` | `/api/v1/job-visits/:id`                                                            | `200 Job visit deleted successfully`, `data: null`                                           |
| `POST`   | `/api/v1/job-visits/:id/timers/start`                                               | `200 Job visit timers started successfully`, `data.jobVisit`                                 |
| `POST`   | `/api/v1/job-visits/:id/timers/pause`                                               | `200 Job visit timers paused successfully`, `data.jobVisit`                                  |
| `POST`   | `/api/v1/job-visits/:id/timers/resume`                                              | `200 Job visit timers resumed successfully`, `data.jobVisit`                                 |
| `POST`   | `/api/v1/job-visits/:id/timers/:userId/pause`                                       | `200 Job visit timer paused successfully`, `data.jobVisit`                                   |
| `POST`   | `/api/v1/job-visits/:id/timers/:userId/resume`                                      | `200 Job visit timer resumed successfully`, `data.jobVisit`                                  |
| `PATCH`  | `/api/v1/job-visits/:id/timers/:userId`                                             | `200 Job visit times changed successfully`, `data.jobVisit`                                  |
| `POST`   | `/api/v1/job-visits/:id/timers/:userId/left-early`                                  | `200 Job visit timer stopped successfully`, `data.jobVisit`                                  |
| `PATCH`  | `/api/v1/job-visits/:id/risk-assessments/:riskAssessmentId`                         | `200 Job visit risk assessment answered successfully`, `data.jobVisit`                       |
| `PATCH`  | `/api/v1/job-visits/:id/risk-assessments/:riskAssessmentId/answer`                  | `200 Job visit risk assessment answer updated successfully`, `data.jobVisit`                 |
| `POST`   | `/api/v1/job-visits/:id/risk-assessments/:riskAssessmentId/photo-upload-urls`       | `200 Photo upload URLs created successfully`, `data.photoUploadUrls`                         |
| `POST`   | `/api/v1/job-visits/:id/custom-risk-assessments`                                    | `201 Job visit risk assessment added successfully`, `data.jobVisit`                          |
| `PATCH`  | `/api/v1/job-visits/:id/custom-risk-assessments/:riskAssessmentId`                  | `200 Job visit risk assessment changed successfully`, `data.jobVisit`                        |
| `DELETE` | `/api/v1/job-visits/:id/custom-risk-assessments/:riskAssessmentId`                  | `200 Job visit risk assessment deleted successfully`, `data.jobVisit`                        |
| `POST`   | `/api/v1/job-visits/:id/custom-method-statements`                                   | `201 Job visit method statement added successfully`, `data.jobVisit`                         |
| `PATCH`  | `/api/v1/job-visits/:id/custom-method-statements/:methodStatementId`                | `200 Job visit method statement changed successfully`, `data.jobVisit`                       |
| `DELETE` | `/api/v1/job-visits/:id/custom-method-statements/:methodStatementId`                | `200 Job visit method statement deleted successfully`, `data.jobVisit`                       |
| `POST`   | `/api/v1/job-visits/:id/leader-notes/image-upload-urls`                             | `200 Image upload URLs created successfully`, `data.imageUploadUrls`                         |
| `GET`    | `/api/v1/job-visits/:id/leader-notes`                                               | `200 Job visit leader notes retrieved successfully`, `data.leaderNotes`, `data.pagination`   |
| `GET`    | `/api/v1/job-visits/:id/leader-notes/:leaderNoteId`                                 | `200 Job visit leader note retrieved successfully`, `data.leaderNote`                        |
| `PATCH`  | `/api/v1/job-visits/:id/leader-notes/:leaderNoteId`                                 | `200 Job visit leader note changed successfully`, `data.jobVisit`                            |
| `DELETE` | `/api/v1/job-visits/:id/leader-notes/:leaderNoteId`                                 | `200 Job visit leader note deleted successfully`, `data.jobVisit`                            |
| `POST`   | `/api/v1/job-visits/:id/leader-notes`                                               | `201 Job visit leader note added successfully`, `data.jobVisit`                              |
| `POST`   | `/api/v1/job-visits/:id/before-photos/photo-upload-urls`                            | `200 Photo upload URLs created successfully`, `data.photoUploadUrls`                         |
| `POST`   | `/api/v1/job-visits/:id/before-photos`                                              | `201 Job visit before photos added successfully`, `data.jobVisit`                            |
| `GET`    | `/api/v1/job-visits/:id/before-photos`                                              | `200 Job visit before photos retrieved successfully`, `data.beforePhotos`, `data.pagination` |
| `DELETE` | `/api/v1/job-visits/:id/before-photos`                                              | `200 Job visit before photos deleted successfully`, `data.jobVisit`                          |
| `POST`   | `/api/v1/job-visits/:id/after-photos/photo-upload-urls`                             | `200 Photo upload URLs created successfully`, `data.photoUploadUrls`                         |
| `POST`   | `/api/v1/job-visits/:id/after-photos`                                               | `201 Job visit after photos added successfully`, `data.jobVisit`                             |
| `GET`    | `/api/v1/job-visits/:id/after-photos`                                               | `200 Job visit after photos retrieved successfully`, `data.afterPhotos`, `data.pagination`   |
| `DELETE` | `/api/v1/job-visits/:id/after-photos`                                               | `200 Job visit after photos deleted successfully`, `data.jobVisit`                           |
| `POST`   | `/api/v1/job-visits/:id/summary`                                                    | `201 Job visit summary added successfully`, `data.jobVisit`                                  |
| `GET`    | `/api/v1/job-visits/:id/summary`                                                    | `200 Job visit summary retrieved successfully`, `data.summary`                               |
| `PATCH`  | `/api/v1/job-visits/:id/summary`                                                    | `200 Job visit summary changed successfully`, `data.jobVisit`                                |
| `DELETE` | `/api/v1/job-visits/:id/summary`                                                    | `200 Job visit summary deleted successfully`, `data.jobVisit`                                |
| `GET`    | `/api/v1/job-visits/:id/sor-lines`                                                  | `200 Job visit SOR lines retrieved successfully`, `data.sorLines`, `data.pagination`         |
| `PATCH`  | `/api/v1/job-visits/:id/sor-lines/:lineId`                                          | `200 Job visit SOR quantity recorded successfully`, `data.sorLine`                           |
| `GET`    | `/api/v1/job-visits/:id/sor-lines/available`                                        | `200 Available SOR lines retrieved successfully`, `data.sorLines`, `data.pagination`         |
| `POST`   | `/api/v1/job-visits/:id/sor-lines`                                                  | `201 SOR lines added to the job visit successfully`, `data.sorLines`                         |
| `POST`   | `/api/v1/job-visits/:id/arrived-at-field`                                           | `200 Arrival at the field submitted successfully`, `data.jobVisit`                           |
| `POST`   | `/api/v1/job-visits/:id/complete`                                                   | `200 Job visit completed successfully`, `data.jobVisit`                                      |
| `POST`   | `/api/v1/job-visits/:id/branded-pdf/upload-url`                                     | `200 Branded PDF upload URL created successfully`, `data.pdfUploadUrl`                       |
| `POST`   | `/api/v1/job-visits/:id/branded-pdf`                                                | `200 Branded PDF saved successfully`, `data.jobVisit`                                        |
| `GET`    | `/api/v1/job-visits/:id/branded-pdf`                                                | `200 Branded PDF retrieved successfully`, `data.pdfUrl`                                      |
| `POST`   | `/api/v1/job-visits/:id/unblock`                                                    | `200 Job visit unblocked successfully`, `data.jobVisit`                                      |
| `PATCH`  | `/api/v1/job-visits/:id/status`                                                     | `200 Job visit status changed successfully`, `data.jobVisit`                                 |
| `PATCH`  | `/api/v1/job-visits/:id/reschedule`                                                 | `200 Job visit planned again successfully`, `data.jobVisit`                                  |
| `GET`    | `/api/v1/job-visits/:id/history`                                                    | `200 Job visit history retrieved successfully`, `data.jobVisitHistories`, `data.pagination`  |
| `GET`    | `/api/v1/job-visits/stats/overview`                                                 | `200 Job visit stats retrieved successfully`, `data`                                         |
| `GET`    | `/api/v1/job-visits/:id/stats/overview`                                             | `200 Job visit stats retrieved successfully`, `data`                                         |
| `POST`   | `/api/v1/job-visits/:id/timers/:userId/approve`                                     | `200 Time sheet approved successfully`, `data.jobVisit`                                      |
| `POST`   | `/api/v1/job-visits/:id/scaffolding-request`                                        | `200 Scaffolding requested successfully`, `data.jobVisit`                                    |
| `POST`   | `/api/v1/job-visits/:id/variations/image-upload-urls`                               | `200 Image upload URLs created successfully`, `data.imageUploadUrls`                         |
| `POST`   | `/api/v1/job-visits/:id/variations`                                                 | `201 Job visit variation submitted successfully`, `data.jobVisit`                            |
| `GET`    | `/api/v1/job-visits/:id/variations`                                                 | `200 Job visit variations retrieved successfully`, `data.variations`, `data.pagination`      |
| `PATCH`  | `/api/v1/job-visits/:id/variations/:variationId`                                    | `200 Job visit variation changed successfully`, `data.jobVisit`                              |
| `DELETE` | `/api/v1/job-visits/:id/variations/:variationId`                                    | `200 Job visit variation deleted successfully`, `data.jobVisit`                              |
| `POST`   | `/api/v1/job-visits/:id/variations/:variationId/rejection-proofs/image-upload-urls` | `200 Image upload URLs created successfully`, `data.imageUploadUrls`                         |
| `POST`   | `/api/v1/job-visits/:id/variations/:variationId/reject`                             | `200 Job visit variation rejected successfully`, `data.jobVisit`                             |
| `POST`   | `/api/v1/job-visits/:id/variations/:variationId/pdf/upload-url`                     | `200 Variation PDF upload URL created successfully`, `data.pdfUploadUrl`                     |
| `POST`   | `/api/v1/job-visits/:id/variations/:variationId/pdf`                                | `200 Variation PDF saved successfully`, `data.jobVisit`                                      |
| `POST`   | `/api/v1/job-visits/:id/variations/:variationId/submit-in-connect`                  | `200 Variation submitted in Connect successfully`, `data.jobVisit`                           |
| `POST`   | `/api/v1/job-visits/:id/variations/:variationId/approval-proofs/image-upload-urls`  | `200 Image upload URLs created successfully`, `data.imageUploadUrls`                         |
| `POST`   | `/api/v1/job-visits/:id/variations/:variationId/approve`                            | `200 Job visit variation approved successfully`, `data.jobVisit`                             |
| `PATCH`  | `/api/v1/job-visits/:id/variations/:variationId/price`                              | `200 Job visit variation price saved successfully`, `data.jobVisit`                          |

## 3. Create

| Field              | Type                                   | Required |
| ------------------ | -------------------------------------- | -------- |
| `jobId`            | a job that is allocated to a gang      | Yes      |
| `title`            | `string`, not empty                    | Yes      |
| `visitDate`        | `YYYY-MM-DD` or `YYYY-MM-DDTHH:mm:ssZ` | Yes      |
| `notes`            | `string`, not empty                    | No       |
| `variationDetails` | `{ isVariationVisit, variationId }`    | No       |

```json
{
  "jobId": "6755e5a6e4b0a1b2c3d4e500",
  "title": "Strip and replace tiles",
  "visitDate": "2026-12-21",
  "notes": "Ring the tenant before arriving"
}
```

- **`variationDetails`** says whether the visit does the work of a variation. Leave it out for a normal visit. For a variation visit send `{ "isVariationVisit": true, "variationId": "<id>" }`. The variation must belong to the same job, be `approved` and have `requiresNewVisit: true` (section 31.11). It can have one such visit at a time: another is allowed only after that visit is cancelled, or completed with an outcome other than `completed`. It cannot be changed after the visit is created. Every visit response returns it, with `variationId: null` on a normal visit; a visit saved before it existed does not have it. The variation's price is not copied onto the new visit.
- **`visitDate`** is a day (`2026-12-21`, taken as 00:00 UTC) or a day and time (`2026-12-21T08:30:00Z`; an offset such as `+01:00` is accepted). It is returned as an ISO 8601 date-time string.
- **`code`** is made by the server: `VIS-` and 6 characters from `A`–`Z` and `2`–`9`, without `O` and `I`. It is unique, never changes, and cannot be sent.
- **The gang** is the job's gang, copied onto the visit when it is created. Moving the job to another gang later does not change an existing visit.
- **`visitNumber`** is the order of this visit among the gang's visits of the same UTC day: 1, 2, 3 and so on, across all of that gang's jobs. Cancelled visits keep their number.
- **Dates never stop a visit.** The dates of the job and its contract are only information. The server sets `isOutOfRange` to `true` when the visit day is:
  - outside the start and end day of the contract (a **Connect** job), or
  - after the job's due date (the client due date, or the planned due date when there is no client due date; a job with neither is never out of range).
  - Days are compared in UTC, so a visit on the due date or on the contract's end day is in range. `isOutOfRange` is recalculated when the visit date is changed. It is not recalculated when the job's or contract's dates change later.

`data.jobVisit` of the `201`:

| Field                 | Type                         | Notes                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| --------------------- | ---------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `_id`                 | `string`                     |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `code`                | `string`                     | `VIS-` and 6 characters, set by the server                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `title`               | `string`                     |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `visitDate`           | `string`                     | ISO 8601 date-time                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `jobVisitType`        | `"roofing" \| "scaffolding"` | Copied from the job's `jobType` when the visit is created. You cannot send it                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `visitNumber`         | `number`                     | Set by the server                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `isOutOfRange`        | `boolean`                    | `true` when outside the contract dates or after the due date                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `variationDetails`    | `object`                     | `{ isVariationVisit, variationId }`, see above                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `notes`               | `string \| null`             |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `outcome`             | `object \| null`             | `null` until the visit is ended: `{ type, description }`, where `type` is `completed`, `temporaryFix`, `variationRequired`, `scaffoldingRequired`, `noAccess`, `unsafe` or `other` (set by the leader), or `cancelled` or `postponed` (set by the planner). It is set when the visit is completed (section 21), cancelled or postponed (section 22), and has `type`, `description`, `recordedByUserId` and `recordedAt`                                                                                                                                                                                                                                                                                                                                    |
| `status`              | `string`                     | `planned` on a new visit; `ongoing` once its timers are started, and it stays so while they are paused. `completed` once the leader completes it (section 21); `cancelled` and `postponed` are set by the planner (section 22), who can move a postponed visit back to `planned` (section 23)                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `ramsCompleted`       | `boolean`                    | `false` on a new visit. `true` once every risk assessment question has an answer (set by the answer API, section 11)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `scaffoldingRequired` | `boolean`                    | `true` once the gang leader requested scaffolding (section 30). It never goes back to `false`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `variations`          | `array`                      | The extra work found on site, submitted by the gang leader (section 31), oldest first. Empty until then. Each has `_id`, `status` (`draft`, `submittedInConnect`, `approved` or `rejected`), `title`, `description`, `images` (signed URLs, empty for a variation without images), `rejectionReason` (`null` unless rejected, section 31.5), `rejectionProofs` (signed URLs, empty unless rejected), `pdf` (signed URL, `null` until the planner saves one, section 31.7), `approvedProofs` (signed URLs, empty unless approved, section 31.9), `totalPriceInPence` (planner only, absent or `null` until the planner sets it, section 31.10), `requiresNewVisit` (`null` or absent until the planner decides, section 31.11), `createdAt` and `updatedAt` |
| `methodStatements`    | `array`                      | A copy of the active method statement steps of the visit's type (roofing or scaffolding) when it was created, in step order. Each has `methodStatementId`, `activityType` (scaffolding only, else `null`), `stepOrder`, `title`, `description`, `isCustom` (`true` for a step the gang leader added to this visit only, section 14). A copy never changes afterwards, even if the step is edited                                                                                                                                                                                                                                                                                                                                                           |
| `riskAssessments`     | `array`                      | A copy of the active risk assessment checks of the visit's type when it was created, oldest first. Each has `riskAssessmentId`, `activityTypes` (scaffolding only, else `[]`), `hazardTitle`, `questionText`, `helpText`, `isCritical`, `isPhotoRequired`, `isCustom` (`true` for a question the gang leader added to this visit only, section 14). A copy never changes afterwards, even if the check is edited                                                                                                                                                                                                                                                                                                                                           |
| `leaderNotes`         | `array`                      | The notes of the gang leader, oldest first. Empty until one is added (section 15). Each has `_id`, `title`, `description`, `images` (signed URLs, empty for a note without images), `createdByUserDetails` (`_id`, `fullName`, `employeeId`, `role`; `null` if the user no longer exists), `createdAt` and `updatedAt`                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `beforePhotos`        | `array`                      | The photographs taken before the work, each a signed URL. Empty until the gang leader adds one                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `visitTimeSheet`      | `array`                      | One entry per person with their own timer. Empty on a new visit. Each entry has `userDetails` (see section 9) Each entry also has `totalMinutesWorked` (section 9) `corrections`, the planner's changes of its times (section 25), and the approval fields `timeSheetApproved`, `totalMinutesApproved` and `approvalReason` (section 29)                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `jobDetails`          | `object \| null`             | `_id`, `code`, `title`, `jobType`, `source`, `connectReference`, `address`, `status`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `gangDetails`         | `object \| null`             | `_id`, `gangCode`, `type`, `status`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `gangSnapshot`        | `object \| null`             | The gang as it was when the visit was created, never changed afterwards: `gangCode`, `type`, `status`, `totalMembers`, `isUnderstaffed`, `gangLeader` and `gangMembers[]`. Each person has `coverStatus`, `coverReason`, `coverStartDate`, `coverEndDate`, `userDetails` (`_id`, `fullName`, `employeeId`, `role`) and `coverUserDetails` (same fields, `null` when nobody covers). `null` on a visit created before this field existed                                                                                                                                                                                                                                                                                                                    |
| `createdAt`           | `string`                     | ISO 8601 date-time                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `updatedAt`           | `string`                     | ISO 8601 date-time                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |

**SOR lines are not part of the visit.** A new visit copies the SOR lines of the job's contract, each with quantity `0` (`null` for a job without a contract). No visit response carries them: read them with section 20.

**Photos are signed URLs.** The server stores only the S3 key of each photo. Wherever a visit is returned (create, list, get one, update, timers, answer), every `beforePhotos`, `afterPhotos`, `riskAssessments[].photos` and `leaderNotes[].images` entry is a complete presigned URL valid for 5 minutes. Use it straight in `<img src>`. Do not store it and do not send it back: when it expires, read the visit again. To save an answer, send keys (section 11), never these URLs.

## 4. List

`GET /api/v1/job-visits`. Every query parameter is optional.

| Parameter             | Values                                                                                                                           | Default     | Notes                                                         |
| --------------------- | -------------------------------------------------------------------------------------------------------------------------------- | ----------- | ------------------------------------------------------------- |
| `search`              | text, not empty                                                                                                                  |             | Part of the visit's `code` or `title`                         |
| `jobId`               | a job id                                                                                                                         |             | The visits of one job                                         |
| `gangId`              | a gang id                                                                                                                        |             | The visits of one gang                                        |
| `jobVisitType`        | `roofing`, `scaffolding`                                                                                                         |             |                                                               |
| `status`              | `planned`, `ongoing`, `completed`, `cancelled`, `postponed`                                                                      |             |                                                               |
| `scaffoldingRequired` | `true`, `false`                                                                                                                  |             | Whether the leader requested scaffolding                      |
| `variationRequired`   | `true`, `false`                                                                                                                  |             | Whether the visit has at least one variation                  |
| `plannerBlockStatus`  | `blocked`, `unblocked`                                                                                                           |             | `blocked`: waiting for the planner after a critical No answer |
| `outcomeType`         | `completed`, `temporaryFix`, `variationRequired`, `scaffoldingRequired`, `noAccess`, `unsafe`, `other`, `cancelled`, `postponed` |             | How the visit ended, or why it was cancelled or postponed     |
| `timeSheetStatus`     | `pending`, `approved`                                                                                                            |             | Completed visits by the approval of their time                |
| `visitDateFrom`       | `YYYY-MM-DD`                                                                                                                     |             | Visits from the start of this day                             |
| `visitDateTo`         | `YYYY-MM-DD`                                                                                                                     |             | Visits up to the end of this day. Not before `visitDateFrom`  |
| `page`                | 1 or more                                                                                                                        | `1`         |                                                               |
| `limit`               | 1 to 100                                                                                                                         | `10`        |                                                               |
| `sortBy`              | `createdAt`, `visitDate`, `visitNumber`, `status`                                                                                | `createdAt` |                                                               |
| `sortOrder`           | `asc`, `desc`                                                                                                                    | `desc`      |                                                               |

All filters can be combined, and a visit must match every one that is sent.

- `scaffoldingRequired` is the request of section 30. It is not the same as `outcomeType=scaffoldingRequired`, which is how a visit was ended (section 21).
- `variationRequired=true` returns the visits with at least one entry in `variations` (section 31). It is not the same as `outcomeType=variationRequired`, which is how a visit was ended (section 21).
- `timeSheetStatus` returns completed visits only. `pending`: at least one person's time is not approved yet (section 29), also when the branded PDF is not saved. `approved`: everyone's time is approved.

Each item in `data.jobVisits` has the shape in section 3. `data.pagination` is `{ page, limit, totalDocuments, totalPages, hasNextPage, hasPrevPage }`. An unknown parameter returns `400 Validation failed`. The messages are `Invalid job ID format`, `Invalid gang ID format`, `Visit date from must be a date in YYYY-MM-DD format`, `Visit date to must be a date in YYYY-MM-DD format` and `Visit date to cannot be before visit date from`.

## 5. Get One

`GET /api/v1/job-visits/:id` returns `data.jobVisit`, in the shape of section 3.

| Status | Message                                                                            | When                 |
| ------ | ---------------------------------------------------------------------------------- | -------------------- |
| `400`  | `Validation failed`, message `Invalid job visit ID format`                         | `:id` is not an id   |
| `404`  | `The selected job visit was not found. Refresh the visit list and select it again` | No visit has this id |

**Material used.** A single visit has `materialsUsed`, the material the gang leader recorded through the [Van Stock APIs](./vanStockApiIntegrationGuide.md): a copy of each material (`materialId`, `title`, `unit`) with `amountUsed`, `vanId`, `recordedByUserDetails` and `recordedAt`. It is `[]` until recorded, and the list API leaves it out. `priceInPence`, the price of one unit at that time, is sent to a `roofingPlanner` only, by this API and by the variation approval, price and new visit responses (31.9, 31.10, 31.11); other responses never have it. The same goes for `totalMaterialCostInPence`, the cost of all the material used, rounded to whole pence (`0` until recorded).

**SOR value.** `totalSorValueInPence` is what the visit's SOR lines are worth to charge the client: `rateInPence` times `quantity` of every line, added up and rounded to whole pence. It is `0` while no quantity is recorded, and on a visit without SOR lines. The server updates it when a quantity is saved (20.2). It is sent to a `roofingPlanner` only, by the same APIs as `totalMaterialCostInPence`, and is not in the list.

**Labour cost.** Each `visitTimeSheet` entry has `labourCostInPence`: the person's `totalMinutesWorked` at their hourly rate on the visit date, rounded to whole pence. `totalLabourCostInPence` on the visit is those costs added up. Both are set when the visit is completed (section 21) and again when a time of a completed visit is corrected (section 25). No break is taken off, and approving a time sheet (section 29) does not change the cost. A person without an hourly rate has `labourCostInPence: null` and counts as `0` in the total. Before completion the entry's cost is `null` and the total `0`; a visit completed before costs were saved may have neither field. Both are sent to a `roofingPlanner` only, by the same APIs as `totalMaterialCostInPence`, and are not in the list.

**Variation costs.** `variationCosts` has one `{ variationId, priceInPence }` entry for each approved variation whose work is done in this visit (`requiresNewVisit: false`, section 31.11). `priceInPence` is that variation's `totalPriceInPence`, what the client is charged. The material and time of that work are recorded on the visit like the rest, so they are already inside `totalMaterialCostInPence` and `totalLabourCostInPence`: do not add `variationCosts` to those. It is `[]` when there is none, and a visit saved before it existed may not have it. It is sent to a `roofingPlanner` only, by the same APIs as `totalMaterialCostInPence`, and is not in the list.

## 6. Update

`PATCH /api/v1/job-visits/:id` changes a **planned** visit whose timer has not started. Send at least one field; only the sent fields change.

| Field       | Type                                   | Notes                                     |
| ----------- | -------------------------------------- | ----------------------------------------- |
| `title`     | `string`                               | Not empty                                 |
| `visitDate` | `YYYY-MM-DD` or `YYYY-MM-DDTHH:mm:ssZ` | The same date rules as create (section 3) |
| `notes`     | `string` or `null`                     | Not empty. `null` clears the notes        |

```json
{ "visitDate": "2026-12-22", "notes": "Gate code 4455" }
```

- The job and the gang cannot be changed here. The visit keeps its gang.
- On the **same day** the visit keeps its `visitNumber`. On **another day** it gets the next number of that day, and the gang's numbers on the old day are left as they are.
- The response is `data.jobVisit`.
- Validation messages: `Send at least one field to update` (an empty body, error `field` is `""`), `Notes cannot be empty`, and the `visitDate` message of section 3.

| Status | Message                                                                              | When                                                    |
| ------ | ------------------------------------------------------------------------------------ | ------------------------------------------------------- |
| `404`  | `The selected job visit was not found. Refresh the visit list and select it again`   | No visit has this id                                    |
| `400`  | `Only planned visits can be changed`                                                 | The visit is not `planned`                              |
| `400`  | `A visit whose timer has started cannot be changed`                                  | Any timer was started on the visit                      |
| `400`  | `A visit was created for a variation of this visit, so this visit cannot be deleted` | Another visit does the work of one of its variations    |
| `404`  | `The selected job was not found. Refresh the job list and select it again`           | A new date was sent and the job no longer exists        |
| `409`  | `The job visit was changed by another request. Please try again`                     | Changed at the same moment: read it again               |
| `409`  | `Another visit was added to this gang's day at the same moment. Please try again`    | The next number of the new day was taken: send it again |

## 7. Delete

`DELETE /api/v1/job-visits/:id` (no body) deletes a **planned** visit whose timer has not started. Success is `200 Job visit deleted successfully` with `data: null`. The gang's other visits keep their numbers. If the deleted visit had the highest number of that gang's day, the next visit created that day takes the number again. The history of a deleted visit is kept (section 26).

| Status | Message                                                                            | When                                      |
| ------ | ---------------------------------------------------------------------------------- | ----------------------------------------- |
| `404`  | `The selected job visit was not found. Refresh the visit list and select it again` | No visit has this id                      |
| `400`  | `Only planned visits can be deleted`                                               | The visit is not `planned`                |
| `400`  | `A visit whose timer has started cannot be deleted`                                | Any timer was started on the visit        |
| `409`  | `The job visit was changed by another request. Please try again`                   | Changed at the same moment: read it again |

## 8. Create Errors

| Status | Message                                                                                                     | When                                                   |
| ------ | ----------------------------------------------------------------------------------------------------------- | ------------------------------------------------------ |
| `400`  | `Validation failed`, with `data.errors`                                                                     | A missing, invalid or unknown field                    |
| `404`  | `The selected job was not found. Refresh the job list and select it again`                                  | No job has this id                                     |
| `400`  | `A visit can only be created for a job that is allocated to a gang. Assign a gang to the job first`         | The job is not `allocated`                             |
| `400`  | `A visit cannot be created in the past. Select today or a future date`                                      | The visit date is before today (UTC)                   |
| `404`  | `The selected variation was not found. Refresh the variation list and select it again`                      | No variation has this id                               |
| `400`  | `The selected variation belongs to another job`                                                             | The variation is of a different job                    |
| `400`  | `Only an approved variation can have its own visit`                                                         | The variation is not `approved`                        |
| `400`  | `This variation is not marked as needing a new visit`                                                       | `requiresNewVisit` is not `true`                       |
| `400`  | `This variation already has a visit that is still to be done or has done its work`                          | It already has a visit                                 |
| `404`  | `The selected gang was not found. Refresh the gang list and select it again`                                | The job's gang no longer exists                        |
| `400`  | `Gang <gangCode> is inactive and cannot take a visit. Make the gang active or move the job to another gang` | The job's gang is inactive                             |
| `409`  | `Another visit was added to this gang's day at the same moment. Please try again`                           | Two visits took the same number at once: send it again |

The validation messages for `visitDate` are `Visit date must be a date (YYYY-MM-DD) or a date and time (YYYY-MM-DDTHH:mm:ssZ)`, and for the other fields `Invalid job ID format`, `Notes cannot be empty`, `Is variation visit must be true or false`, `Invalid variation ID format` and `Send variationId for a variation visit, and only for one`.

## 9. Start, Pause and Resume Everyone's Timer

These three endpoints start, pause and resume the timers of the whole gang at once. A timer starts only for everyone together: there is no start for one person. It ends for everyone only when the visit is completed (section 21), or for one person who leaves early (section 10). Only a roofing operative who leads the visit's gang today can call them: the regular leader, or the person covering the leader while the cover lasts. Roofing planners and every other role get `403`. The visit must be `planned` or `ongoing`. Success is `200` with `data.jobVisit`, in the shape of section 3. Every person changed gets the same event with the same time, in one write, so either all of them change or none does. The time is the server's time when the request arrives, and it cannot be changed afterwards.

| Endpoint                                    | Body                  | Success                                     | Changes                                                                                                    |
| ------------------------------------------- | --------------------- | ------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| `POST /api/v1/job-visits/:id/timers/start`  | none                  | `200 Job visit timers started successfully` | Everyone working with the gang today who has no timer yet                                                  |
| `POST /api/v1/job-visits/:id/timers/pause`  | `{ "reason": "..." }` | `200 Job visit timers paused successfully`  | Every running timer. Paused and stopped timers are left as they are                                        |
| `POST /api/v1/job-visits/:id/timers/resume` | none                  | `200 Job visit timers resumed successfully` | Every paused timer of someone working with the gang today. Running and stopped timers are left as they are |

Each person gets an entry in `visitTimeSheet`, and each call adds one event to it:

```json
{
  "userDetails": {
    "_id": "6755e5a6e4b0a1b2c3d4e910",
    "fullName": "Sam Carter",
    "employeeId": "1042",
    "role": "roofingOperative"
  },
  "startedAt": "2026-12-22T08:02:11.000Z",
  "endedAt": null,
  "totalMinutesWorked": null,
  "timeSheetApproved": false,
  "totalMinutesApproved": null,
  "approvalReason": null,
  "events": [
    {
      "type": "start",
      "occurredAt": "2026-12-22T08:02:11.000Z",
      "recordedAt": "2026-12-22T08:02:11.000Z",
      "byUserDetails": {
        "_id": "6755e5a6e4b0a1b2c3d4e911",
        "fullName": "Alex Hughes",
        "employeeId": "1001",
        "role": "roofingOperative"
      },
      "reason": null
    }
  ]
}
```

- **Start:** timers can be started only on the visit date (the UTC day of `visitDate`), not before and not after. A gang works one visit at a time, so start is refused while another visit of the same gang has a timer that is running or paused (started and not stopped). It is refused too while another visit of the same gang is `ongoing`, even when all its timers are stopped. Complete that visit first. It is also refused while anyone it would start (the leader, members and covers working today) has a timer that is running or paused on another visit, even a visit of another gang: a person is in one place at a time. Nobody is started in that case. "working with the gang today" is the leader and members who are present, and anyone covering one while the cover lasts. A member who is covered or uncovered has no timer, their cover does. People who already have a timer are skipped.
- **Pause:** `reason` is required, a string that is not empty, and is saved on every pause event. A timer can be paused as many times as needed, each pause needing a resume (section 10, or all at once with the resume endpoint above) before the next one.
- **Automatic pause:** a `no` answer to a risk assessment question also pauses every running timer (sections 11 and 13).
- **Resume:** resumes every paused timer of someone working with the gang today, all with the same time. A paused timer of a person who was covered or uncovered since is left paused until the visit is completed. Use section 10 to resume one person.
- **End:** there is no stop for everyone. The timers that are running or paused end when the leader completes the visit (section 21), which needs the outcome. Only one person who leaves early is stopped before that (section 10).

The person is in `userDetails` and the user who recorded an event in `byUserDetails`, each with `_id`, `fullName`, `employeeId` (`null` if none) and `role`. `userId` and `byUserId` are not sent. Both are `null` if the user no longer exists. The same shape is in the visit list and the visit details.

`totalMinutesWorked` is the person's time on the visit in whole minutes: every period from a `start` or `resume` event to the next `pause` or `end`, added up and then rounded to the nearest minute, so pauses are left out. The server saves it when the person's timer stops (they leave early, section 10, or the visit is completed, section 21) and works it out again when a planner corrects a time (section 25). It is `null` while the timer is running or paused, so work out a live clock from `events`.

| Status | Message                                                                                                                                                                                                                        | When                                                                              |
| ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------- |
| `400`  | `Validation failed`, with `data.errors`                                                                                                                                                                                        | An invalid id, or a pause without `reason` (`Reason is required`)                 |
| `403`  | `Only the leader of this gang can change the timers of its visits`                                                                                                                                                             | The signed-in operative does not lead the visit's gang                            |
| `404`  | `The selected job visit was not found. Refresh the visit list and select it again`                                                                                                                                             | No visit has this id                                                              |
| `404`  | `The selected gang was not found. Refresh the gang list and select it again`                                                                                                                                                   | The visit's gang no longer exists                                                 |
| `400`  | `Timers can only be changed on a planned or ongoing visit`                                                                                                                                                                     | The visit is completed, cancelled or postponed                                    |
| `400`  | `The timers can only be started on the visit date (<YYYY-MM-DD>)`                                                                                                                                                              | Start, and today is not the visit date                                            |
| `400`  | `This gang has no leader today because the leader is not covered. Cover the leader before starting the timers`                                                                                                                 | Start, and the gang leader is uncovered, or their cover is not on today           |
| `400`  | `No one is working with this gang today, so there is no timer to start`                                                                                                                                                        | Start, and nobody on the gang is present or covering                              |
| `400`  | `These people already have a timer running on another visit: <name> (<email or employee ID>), .... Complete that visit before starting this one`, `data.users` (`_id`, `fullName`, `employeeId`) and `data.ongoingJobVisitIds` | Start, and someone to be started has a timer that is not stopped on another visit |
| `400`  | `This gang already has a timer running on another visit (visit <n> on <date>). Complete that visit before starting this one`, `data.ongoingJobVisitId`                                                                         | Start, and another visit of this gang has a timer that is not stopped             |
| `400`  | `This gang already has another ongoing visit (visit <n> on <date>). Complete that visit before starting this one`, `data.ongoingJobVisitId`                                                                                    | Start, and another visit of this gang is `ongoing` with no open timer             |
| `400`  | `Everyone working with this gang today already has a timer on this visit`                                                                                                                                                      | Start, and every person already has a timer                                       |
| `400`  | `No timer is running on this visit, so there is nothing to pause`                                                                                                                                                              | Pause, and no timer is running                                                    |
| `400`  | `No timer is paused for someone working with this gang today, so there is nothing to resume`                                                                                                                                   | Resume, and no timer is paused                                                    |
| `409`  | `The job visit was changed by another request. Please try again`                                                                                                                                                               | Changed at the same moment: read it again                                         |

## 10. Pause, Resume and Stop One Member's Timer

These three endpoints change the timer of one person: pause and resume for a member who has to leave the site for a while, and `left-early` for a member who leaves and does not come back. They have the same access as section 9, for one person per call, and the visit must be `planned` or `ongoing`. `:userId` is the person's id. Success is `200` with `data.jobVisit`, in the shape of section 3. Each call adds one event to that person's `events`, with the server's time.

| Endpoint                                                | Body                  | Success                                    | Event    |
| ------------------------------------------------------- | --------------------- | ------------------------------------------ | -------- |
| `POST /api/v1/job-visits/:id/timers/:userId/pause`      | `{ "reason": "..." }` | `200 Job visit timer paused successfully`  | `pause`  |
| `POST /api/v1/job-visits/:id/timers/:userId/resume`     | none                  | `200 Job visit timer resumed successfully` | `resume` |
| `POST /api/v1/job-visits/:id/timers/:userId/left-early` | none                  | `200 Job visit timer stopped successfully` | `end`    |

- **Pause:** `reason` is required, a string that is not empty. Only a running timer can pause.
- **Left early:** stops the timer of one person at the server's time, so their on-site time ends when they left. It adds an `end` event with `reason` `Left early` and sets `endedAt`, and works on a running or a paused timer. After that the timer is stopped for good: the later start, pause and resume for everyone leave it as it is, and the others keep working. Unlike completing the visit, it is allowed while a risk assessment question has no answer. It does not bring a replacement: a cover who starts later gets a timer from the start endpoint of section 9. **The leader cannot leave early:** the call is refused for the person leading the gang today (the leader, or the cover while it lasts). To leave, they finish the visit and complete it (section 21), so hide this action on their own timer.
- **Resume:** only a paused timer can resume, and only for someone working with the gang today. Time is recorded for the cover, never for the person they cover, and never for an uncovered person. A pause is always allowed, so the time of such a person can be stopped.

| Status | Message                                                                                                                                                                            | When                                                              |
| ------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| `400`  | `Validation failed`, with `data.errors`                                                                                                                                            | An invalid id, or a pause without `reason` (`Reason is required`) |
| `403`  | `Only the leader of this gang can change the timers of its visits`                                                                                                                 | The signed-in operative does not lead the visit's gang            |
| `404`  | `The selected job visit was not found. Refresh the visit list and select it again`                                                                                                 | No visit has this id                                              |
| `404`  | `The selected gang was not found. Refresh the gang list and select it again`                                                                                                       | The visit's gang no longer exists                                 |
| `404`  | `The selected user was not found. Refresh the user list and select it again`                                                                                                       | No user has this id                                               |
| `400`  | `Timers can only be changed on a planned or ongoing visit`                                                                                                                         | The visit is completed, cancelled or postponed                    |
| `400`  | `The timer of <name> has not been started on this visit`                                                                                                                           | The person has no timer on this visit yet                         |
| `400`  | `The timer of <name> was already stopped on this visit`                                                                                                                            | The timer was stopped                                             |
| `400`  | `The timer of <name> is already paused`                                                                                                                                            | Pause on a paused timer                                           |
| `400`  | `The timer of <name> is not paused`                                                                                                                                                | Resume on a timer that is not paused                              |
| `400`  | `<name> is not working with this gang today, so their timer cannot be resumed`                                                                                                     | Resume, and the person is covered, uncovered or not on the gang   |
| `400`  | `The gang leader cannot leave a visit early. To leave, finish the visit by answering every safety question, adding the before and after photos and the summary, and completing it` | Left early, for the person leading the gang today                 |
| `409`  | `The job visit was changed by another request. Please try again`                                                                                                                   | Changed at the same moment: read it again                         |

## 11. Answer a Risk Assessment Question

`PATCH /api/v1/job-visits/:id/risk-assessments/:riskAssessmentId`

One question at a time. `:riskAssessmentId` is the `riskAssessmentId` of an entry in the visit's `riskAssessments`. Only the roofing operative who leads the visit's gang today can answer, and the visit must be `planned` or `ongoing`. A question is answered **once** here: a question that already has an answer is refused, and its answer is changed with the update endpoint (section 13).

```json
{
  "answer": "no",
  "photos": [
    "job-visits/6755e5a6e4b0a1b2c3d4e600/risk-assessments/6755e5a6e4b0a1b2c3d4e701/0b8f3c5e-6a2d-4c1f-9d3e-7a1b2c3d4e5f.jpg"
  ]
}
```

| Field    | Type              | Notes                                                                                                                                                                                                                                                |
| -------- | ----------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `answer` | `"yes"` \| `"no"` | Required                                                                                                                                                                                                                                             |
| `photos` | `string[]`        | Optional, default `[]`, up to 5, none empty. Each is a `key` returned by the photo upload URLs endpoint (section 12) for this same question, sent once. At least one when the question has `isPhotoRequired: true`; must be empty when it is `false` |

Success is `200 Job visit risk assessment answered successfully` with `data.jobVisit`, in the shape of section 3. The answered entry in `riskAssessments` has `answer` and `photos`; entries not answered yet have `answer: null` and `photos: []`. When the last unanswered question gets its answer, the server sets `ramsCompleted` to `true` on the visit. It never goes back to `false`, because an answer can be changed but not removed. **A `no` pauses every running timer** of the visit, on a critical question or not. Each gets a `pause` event with `reason` `Risk assessment answered no`, saved in the same write as the answer. Paused and stopped timers are left as they are, and nothing is paused when no timer is running. The pause does not block the visit: the timers can be resumed (sections 9 and 10), and timers started after the answer run normally. Read the timers from `data.jobVisit.visitTimeSheet`.

| Status | Message                                                                                                              | When                                                                                                                           |
| ------ | -------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `400`  | `Validation failed`, with `data.errors`                                                                              | An invalid id, `Answer must be yes or no`, `A photo cannot be empty`, `A maximum of 5 photos can be sent`, or an unknown field |
| `400`  | `This question is already answered. Update its answer instead`                                                       | The question already has an answer                                                                                             |
| `409`  | `The job visit was changed by another request. Please try again`                                                     | Answered at the same moment, or, for a `no`, the visit changed at the same moment: read the visit again                        |
| `400`  | `The photos must be the ones uploaded for this question. Request upload URLs, upload the photos and send their keys` | A photo is not a key given by the photo upload URLs endpoint for this visit and question, or is sent twice                     |
| `400`  | `This question needs at least one photo. Add a photo and submit again`                                               | The question has `isPhotoRequired` and `photos` is empty                                                                       |
| `400`  | `This question does not need a photo. Submit the answer without photos`                                              | The question has `isPhotoRequired: false` and `photos` is not empty                                                            |
| `400`  | `The risk assessment can only be answered on a planned or ongoing visit`                                             | The visit is completed, cancelled or postponed                                                                                 |
| `403`  | `Only the leader of this gang can answer the risk assessment of its visits`                                          | The signed-in operative does not lead the visit's gang                                                                         |
| `404`  | `The selected job visit was not found. Refresh the visit list and select it again`                                   | No visit has this id                                                                                                           |
| `404`  | `The selected gang was not found. Refresh the gang list and select it again`                                         | The visit's gang no longer exists                                                                                              |
| `404`  | `The selected risk assessment question was not found on this visit. Refresh the visit and select it again`           | The id is not one of the visit's questions                                                                                     |

## 12. Get Photo Upload URLs for a Risk Assessment Question

`POST /api/v1/job-visits/:id/risk-assessments/:riskAssessmentId/photo-upload-urls`

Photos do not travel through this API. The file goes straight to a private S3 bucket in three steps:

1. Call this endpoint. It returns one upload URL and one `key` for each photo you ask for.
2. Send each file to its `uploadUrl` with `PUT`. The body is the file itself, and the `Content-Type` header must be the same `contentType` you asked for. This request goes to S3, not to this API, and it carries no cookie.
3. Keep the `key` of every photo that uploaded successfully.

Only the roofing operative who leads the visit's gang today can ask, the visit must be `planned` or `ongoing`, and the question must have `isPhotoRequired: true`. The server picks every `key`; you cannot choose a path.

```json
{ "photos": [{ "contentType": "image/jpeg" }, { "contentType": "image/png" }] }
```

| Field                  | Type                            | Notes                                 |
| ---------------------- | ------------------------------- | ------------------------------------- |
| `photos`               | `{ contentType }[]`             | Required, from 1 to 5 entries         |
| `photos[].contentType` | `"image/jpeg"` \| `"image/png"` | Required. The file type of that photo |

Success is `200 Photo upload URLs created successfully`:

```json
{
  "photoUploadUrls": [
    {
      "key": "job-visits/<visitId>/risk-assessments/<riskAssessmentId>/<uuid>.jpg",
      "uploadUrl": "https://<bucket>.s3.<region>.amazonaws.com/...?X-Amz-Signature=...",
      "expiresInSeconds": 300
    }
  ]
}
```

- The entries come back in the order you asked for them.
- An `uploadUrl` works for 5 minutes (`expiresInSeconds`). After that, ask again.
- This endpoint stores nothing and does not check the upload. A URL that is never used leaves nothing behind.
- Send these keys, not the URLs, to the answer endpoint (section 11). It refuses a key that was not given here for the same visit and question.

| Status | Message                                                                                                    | When                                                                                                                                                                                   |
| ------ | ---------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `400`  | `Validation failed`, with `data.errors`                                                                    | An invalid id, `Photos are required`, `Send at least one photo`, `A maximum of 5 photos can be requested at once`, `Content type must be image/jpeg or image/png`, or an unknown field |
| `400`  | `Photos can only be uploaded for the risk assessment of a planned or ongoing visit`                        | The visit is completed, cancelled or postponed                                                                                                                                         |
| `400`  | `This question does not need a photo. Submit the answer without photos`                                    | The question has `isPhotoRequired: false`                                                                                                                                              |
| `403`  | `Only the leader of this gang can upload photos for the risk assessment of its visits`                     | The signed-in operative does not lead the visit's gang                                                                                                                                 |
| `404`  | `The selected job visit was not found. Refresh the visit list and select it again`                         | No visit has this id                                                                                                                                                                   |
| `404`  | `The selected gang was not found. Refresh the gang list and select it again`                               | The visit's gang no longer exists                                                                                                                                                      |
| `404`  | `The selected risk assessment question was not found on this visit. Refresh the visit and select it again` | The id is not one of the visit's questions                                                                                                                                             |

## 13. Update the Answer of a Risk Assessment Question

`PATCH /api/v1/job-visits/:id/risk-assessments/:riskAssessmentId/answer`

Changes the answer and photos of a question that is **already answered** (first answers use section 11). Only the roofing operative who leads the visit's gang today can change it, and the visit must be `planned` or `ongoing`.

```json
{
  "answer": "yes",
  "photos": ["<a photo already on the answer>", "<key of a new upload>"]
}
```

| Field    | Type              | Notes                                                                                                                                                 |
| -------- | ----------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| `answer` | `"yes"` \| `"no"` | Required                                                                                                                                              |
| `photos` | `string[]`        | Optional, default `[]`, up to 5, none empty, none twice. At least one when the question has `isPhotoRequired: true`; must be empty when it is `false` |

**`photos` is the complete list the answer will have afterwards.** Each entry is one of:

- **A photo already on the answer.** Send the URL the visit returned for it, exactly as received (even if it has expired). Entries you leave out are removed.
- **A new photo.** Upload it first (section 12) and send its `key`, not its URL.

| What you want          | What to send                                         |
| ---------------------- | ---------------------------------------------------- |
| Replace every photo    | The new keys only                                    |
| Replace some           | The URLs of the photos to keep, plus the new keys    |
| Remove some            | Only the URLs of the photos to keep                  |
| Add photos             | All the current URLs, plus the new keys (5 in total) |
| Change only the answer | All the current URLs, and the new `answer`           |

- **Changing the answer to `no` pauses every running timer**, as in section 11. Saving a question that is already `no` again (for example to change its photos) pauses nothing.
- **Removed photos** leave the answer, but their files are kept for the visit history (section 26).
- A photo that is neither on the answer nor an upload for this question is refused. Nothing is saved or deleted.
- Success is `200 Job visit risk assessment answer updated successfully` with `data.jobVisit`, in the shape of section 3. `ramsCompleted` does not change: an answered question stays answered.
- The change is recorded in the audit log.

| Status | Message                                                                                                                                                 | When                                                                                                                           |
| ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `400`  | `Validation failed`, with `data.errors`                                                                                                                 | An invalid id, `Answer must be yes or no`, `A photo cannot be empty`, `A maximum of 5 photos can be sent`, or an unknown field |
| `400`  | `This question is not answered yet. Answer it first`                                                                                                    | The question has no answer yet (use section 11)                                                                                |
| `400`  | `This question needs at least one photo. Add a photo and submit again`                                                                                  | The question has `isPhotoRequired` and `photos` is empty                                                                       |
| `400`  | `This question does not need a photo. Submit the answer without photos`                                                                                 | The question has `isPhotoRequired: false` and `photos` is not empty                                                            |
| `400`  | `The photos must be the ones already on this answer or the ones uploaded for this question. Request upload URLs, upload the photos and send their keys` | A photo is not on the answer, is not an upload for this question, or is sent twice                                             |
| `400`  | `The risk assessment answer can only be changed on a planned or ongoing visit`                                                                          | The visit is completed, cancelled or postponed                                                                                 |
| `403`  | `Only the leader of this gang can change the risk assessment answers of its visits`                                                                     | The signed-in operative does not lead the visit's gang                                                                         |
| `404`  | `The selected job visit was not found. Refresh the visit list and select it again`                                                                      | No visit has this id                                                                                                           |
| `404`  | `The selected gang was not found. Refresh the gang list and select it again`                                                                            | The visit's gang no longer exists                                                                                              |
| `404`  | `The selected risk assessment question was not found on this visit. Refresh the visit and select it again`                                              | The id is not one of the visit's questions                                                                                     |
| `409`  | `The job visit was changed by another request. Please try again`                                                                                        | The answer, or for a change to `no` the visit, changed at the same moment: read the visit again                                |

## 14. Add Your Own Questions and Steps to One Visit

The gang leader can add risk assessment questions and method statement steps that exist **on this visit only**. The admin lists are not changed and no other visit sees them. They have `isCustom: true`.

| Method   | Path                                                                 | Body                                                                                  |
| -------- | -------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| `POST`   | `/api/v1/job-visits/:id/custom-risk-assessments`                     | `hazardTitle`, `questionText` (required), `helpText`, `isCritical`, `isPhotoRequired` |
| `PATCH`  | `/api/v1/job-visits/:id/custom-risk-assessments/:riskAssessmentId`   | Any of the same fields, at least one. `helpText: null` clears it                      |
| `DELETE` | `/api/v1/job-visits/:id/custom-risk-assessments/:riskAssessmentId`   | None                                                                                  |
| `POST`   | `/api/v1/job-visits/:id/custom-method-statements`                    | `title` (required), `description`                                                     |
| `PATCH`  | `/api/v1/job-visits/:id/custom-method-statements/:methodStatementId` | `title`, `description`, at least one. `description: null` clears it                   |
| `DELETE` | `/api/v1/job-visits/:id/custom-method-statements/:methodStatementId` | None                                                                                  |

- **Who and when:** only the roofing operative who leads the visit's gang today, on a `planned` or `ongoing` visit whose timer is **started and not stopped** (a person's timer is running or paused). Before the timer starts, or after every timer is stopped, it is refused.
- **A new question starts unanswered.** Answer it with sections 11 to 13 like any other. Adding one sets `ramsCompleted` to `false` again, and the visit cannot be completed until it is answered.
- **A new step** is placed after the last step (`stepOrder` is the highest plus 1), with `activityType: null`.
- **Change or delete:** only an item with `isCustom: true`, never a copy of the admin's. A question that is **answered** cannot be changed or deleted. Deleting the last unanswered question can set `ramsCompleted` to `true`.
- Success returns `data.jobVisit` in the shape of section 3. Every change is recorded in the audit log.

| Status | Message                                                                                                    | When                                                                             |
| ------ | ---------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| `400`  | `Validation failed`, with `data.errors`                                                                    | An invalid id, a missing or empty field, no field to update, or an unknown field |
| `400`  | `The RAMS can only be added or changed on a planned or ongoing visit`                                      | The visit is completed, cancelled or postponed                                   |
| `400`  | `The RAMS of a visit can only be added or changed while its timer is started. Start the timer first`       | No timer is started, or all are stopped                                          |
| `400`  | `Only a question added to this visit can be changed or deleted`                                            | The question is a copy of the admin's                                            |
| `400`  | `An answered question cannot be changed or deleted`                                                        | The question has an answer                                                       |
| `400`  | `Only a step added to this visit can be changed or deleted`                                                | The step is a copy of the admin's                                                |
| `403`  | `Only the leader of this gang can add or change the RAMS of its visits`                                    | The signed-in operative does not lead the visit's gang                           |
| `404`  | `The selected job visit was not found. Refresh the visit list and select it again`                         | No visit has this id                                                             |
| `404`  | `The selected gang was not found. Refresh the gang list and select it again`                               | The visit's gang no longer exists                                                |
| `404`  | `The selected risk assessment question was not found on this visit. Refresh the visit and select it again` | The id is not one of the visit's questions                                       |
| `404`  | `The selected method statement step was not found on this visit. Refresh the visit and select it again`    | The id is not one of the visit's steps                                           |
| `409`  | `The job visit was changed by another request. Please try again`                                           | The visit changed at the same moment: read it again                              |

## 15. Add a Leader Note

The gang leader can write notes on a visit, each with a title, a description and up to 5 optional images. Images do not travel through this API: the file goes straight to the private S3 bucket (the same three steps as section 12), so adding a note takes **two calls when it has images, and one when it has none**.

Only the roofing operative who leads the visit's gang today (or the one covering the leader) can use both endpoints, and the visit must be `planned` or `ongoing` with its timer **started and not stopped** (a person's timer is running or paused). Before the timer starts, or after every timer is stopped, both are refused.

### 15.1 Get image upload URLs

`POST /api/v1/job-visits/:id/leader-notes/image-upload-urls`

```json
{ "images": [{ "contentType": "image/jpeg" }, { "contentType": "image/png" }] }
```

| Field                  | Type                            | Notes                                 |
| ---------------------- | ------------------------------- | ------------------------------------- |
| `images`               | `{ contentType }[]`             | Required, from 1 to 5 entries         |
| `images[].contentType` | `"image/jpeg"` \| `"image/png"` | Required. The file type of that image |

Success is `200 Image upload URLs created successfully`:

```json
{
  "imageUploadUrls": [
    {
      "key": "job-visits/<visitId>/leader-notes/<uuid>.jpg",
      "uploadUrl": "https://<bucket>.s3.<region>.amazonaws.com/...?X-Amz-Signature=...",
      "expiresInSeconds": 300
    }
  ]
}
```

- Send each file to its `uploadUrl` with `PUT`. The body is the file itself and the `Content-Type` header must be the same `contentType` you asked for. This request goes to S3, not to this API, and carries no cookie. Keep the `key` of every image that uploaded.
- The entries come back in the order you asked for them. An `uploadUrl` works for 5 minutes (`expiresInSeconds`); after that, ask again.
- This endpoint stores nothing and does not check the upload. A URL that is never used leaves nothing behind.

### 15.2 Add the note

`POST /api/v1/job-visits/:id/leader-notes`

```json
{
  "title": "Rotten fascia boards",
  "description": "Found rotten fascia on the north side, needs a variation.",
  "images": ["job-visits/<visitId>/leader-notes/<uuid>.jpg"]
}
```

| Field         | Type       | Notes                                                                                                      |
| ------------- | ---------- | ---------------------------------------------------------------------------------------------------------- |
| `title`       | `string`   | Required, not empty                                                                                        |
| `description` | `string`   | Required, not empty                                                                                        |
| `images`      | `string[]` | Optional, default `[]`, up to 5, none empty, none twice. Keys from section 15.1 for this visit, never URLs |

- Success is `201 Job visit leader note added successfully` with `data.jobVisit` in the shape of section 3. The new note is the last entry of `leaderNotes`; its `createdByUserDetails` is you.
- To change a note see section 15.3, to delete one section 15.4.
- The server refuses a key that was not given for this visit, or that is already on another note of the visit. Nothing is saved.
- Every note is recorded in the audit log.

### 15.3 Change a note

`PATCH /api/v1/job-visits/:id/leader-notes/:leaderNoteId`

Only the leader of the visit's gang, on a `planned` or `ongoing` visit whose timer is **started and not stopped**. Every field is optional, but at least one must be sent; only the fields you send change.

```json
{
  "title": "Rotten fascia boards (north)",
  "description": "Updated description",
  "images": ["<an image already on the note>", "<key of a new upload>"]
}
```

| Field         | Type       | Notes                                                                                                                             |
| ------------- | ---------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `title`       | `string`   | Not empty                                                                                                                         |
| `description` | `string`   | Not empty                                                                                                                         |
| `images`      | `string[]` | Up to 5, none empty, none twice. **The complete list the note will have afterwards.** Leave it out to keep the images as they are |

Each entry of `images` is one of:

- **An image already on the note.** Send the URL the visit returned for it, exactly as received (even if it has expired). Entries you leave out are removed.
- **A new image.** Upload it first (section 15.1) and send its `key`, not its URL.

| What you want                        | What to send                                         |
| ------------------------------------ | ---------------------------------------------------- |
| Change only the title or description | Leave `images` out                                   |
| Remove every image                   | `"images": []`                                       |
| Remove some                          | Only the URLs of the images to keep                  |
| Replace some                         | The URLs of the images to keep, plus the new keys    |
| Add images                           | All the current URLs, plus the new keys (5 in total) |
| Replace every image                  | The new keys only                                    |

- **Removed images** leave the note, but their files are kept for the visit history (section 26).
- An image that is neither on this note nor an upload for this visit, or that is already on another note, is refused. Nothing is saved or deleted.
- Success is `200 Job visit leader note changed successfully` with `data.jobVisit`. The note's `updatedAt` changes. Any leader of the gang can change any note of the visit.
- The change is recorded in the audit log.

### 15.4 Delete a note

`DELETE /api/v1/job-visits/:id/leader-notes/:leaderNoteId`

No body. Only the leader of the visit's gang, on a `planned` or `ongoing` visit whose timer is **started and not stopped**: once every timer is stopped, a note can no longer be deleted. Success is `200 Job visit leader note deleted successfully` with `data.jobVisit`. The note is removed from the visit and cannot be restored. The visit history (section 26) keeps what it said and its images. The deletion is recorded in the audit log.

### 15.5 Errors

| Status | Message                                                                                                                                                    | When                                                                                                                                                                                                                                                                                                                                                                                                              |
| ------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `400`  | `Validation failed`, with `data.errors`                                                                                                                    | An invalid id, `Images are required`, `Send at least one image`, `A maximum of 5 images can be requested at once`, `Content type must be image/jpeg or image/png`, `Title is required`, `Description is required`, `An image cannot be empty`, `A maximum of 5 images can be sent`, `Title cannot be empty`, `Description cannot be empty`, `At least one field must be provided for update`, or an unknown field |
| `400`  | `Images can only be uploaded for the notes of a planned or ongoing visit`                                                                                  | 15.1: the visit is completed, cancelled or postponed                                                                                                                                                                                                                                                                                                                                                              |
| `400`  | `Notes can only be added to a planned or ongoing visit`                                                                                                    | 15.2: the visit is completed, cancelled or postponed                                                                                                                                                                                                                                                                                                                                                              |
| `400`  | `The images must be the ones uploaded for this visit's notes. Request upload URLs, upload the images and send their keys`                                  | 15.2: an image is not a key given for this visit, or is sent twice                                                                                                                                                                                                                                                                                                                                                |
| `400`  | `An image is already on another note of this visit. Upload a new image for this note`                                                                      | 15.2: an image key is already on another note                                                                                                                                                                                                                                                                                                                                                                     |
| `400`  | `Images for the notes of a visit can only be uploaded while its timer is started. Start the timer first`                                                   | 15.1: no timer is started, or all are stopped                                                                                                                                                                                                                                                                                                                                                                     |
| `400`  | `Notes can only be added to a visit while its timer is started. Start the timer first`                                                                     | 15.2: no timer is started, or all are stopped                                                                                                                                                                                                                                                                                                                                                                     |
| `400`  | `Notes can only be deleted from a planned or ongoing visit`                                                                                                | 15.4: the visit is completed, cancelled or postponed                                                                                                                                                                                                                                                                                                                                                              |
| `400`  | `Notes can only be deleted from a visit while its timer is started. Start the timer first`                                                                 | 15.4: no timer is started, or all are stopped                                                                                                                                                                                                                                                                                                                                                                     |
| `403`  | `Only the leader of this gang can delete notes from its visits`                                                                                            | 15.4: the signed-in operative does not lead the visit's gang                                                                                                                                                                                                                                                                                                                                                      |
| `404`  | `The selected leader note was not found on this visit. Refresh the visit and select it again`                                                              | 15.3 and 15.4: the id is not one of the visit's notes                                                                                                                                                                                                                                                                                                                                                             |
| `400`  | `Notes can only be changed on a planned or ongoing visit`                                                                                                  | 15.3: the visit is completed, cancelled or postponed                                                                                                                                                                                                                                                                                                                                                              |
| `400`  | `Notes can only be changed on a visit while its timer is started. Start the timer first`                                                                   | 15.3: no timer is started, or all are stopped                                                                                                                                                                                                                                                                                                                                                                     |
| `400`  | `The images must be the ones already on this note or the ones uploaded for this visit's notes. Request upload URLs, upload the images and send their keys` | 15.3: an image is not on the note, is not an upload for this visit, is on another note, or is sent twice                                                                                                                                                                                                                                                                                                          |
| `403`  | `Only the leader of this gang can change notes of its visits`                                                                                              | 15.3: the signed-in operative does not lead the visit's gang                                                                                                                                                                                                                                                                                                                                                      |
| `403`  | `Only the leader of this gang can upload images for the notes of its visits`                                                                               | 15.1: the signed-in operative does not lead the visit's gang                                                                                                                                                                                                                                                                                                                                                      |
| `403`  | `Only the leader of this gang can add notes to its visits`                                                                                                 | 15.2: the signed-in operative does not lead the visit's gang                                                                                                                                                                                                                                                                                                                                                      |
| `404`  | `The selected job visit was not found. Refresh the visit list and select it again`                                                                         | No visit has this id                                                                                                                                                                                                                                                                                                                                                                                              |
| `404`  | `The selected gang was not found. Refresh the gang list and select it again`                                                                               | The visit's gang no longer exists                                                                                                                                                                                                                                                                                                                                                                                 |
| `409`  | `The job visit was changed by another request. Please try again`                                                                                           | 15.2, 15.3 and 15.4: the visit changed at the same moment: read it again                                                                                                                                                                                                                                                                                                                                          |

## 16. List and Get Leader Notes

Roofing planners and roofing operatives can read the notes of a visit, the same as the visit itself (any operative, not only the leader). A note is the shape of an entry of `leaderNotes` (section 3): `_id`, `title`, `description`, `images` (signed URLs valid for 5 minutes, read again when they expire), `createdByUserDetails`, `createdAt` and `updatedAt`.

### 16.1 List

`GET /api/v1/job-visits/:id/leader-notes`

| Parameter   | Values               | Default     | Notes                                                      |
| ----------- | -------------------- | ----------- | ---------------------------------------------------------- |
| `search`    | text                 |             | Matches part of the `title` or the `description`, any case |
| `page`      | 1 or more            | `1`         |                                                            |
| `limit`     | 1 to 100             | `10`        |                                                            |
| `sortBy`    | `createdAt`, `title` | `createdAt` |                                                            |
| `sortOrder` | `asc`, `desc`        | `desc`      | Newest first by default                                    |

Success is `200 Job visit leader notes retrieved successfully` with `data.leaderNotes` and `data.pagination` (`{ page, limit, totalDocuments, totalPages, hasNextPage, hasPrevPage }`). A visit without notes returns an empty `leaderNotes`. An unknown parameter returns `400 Validation failed`.

### 16.2 Get one

`GET /api/v1/job-visits/:id/leader-notes/:leaderNoteId`

Success is `200 Job visit leader note retrieved successfully` with `data.leaderNote`.

### 16.3 Errors

| Status | Message                                                                                       | When                                                  |
| ------ | --------------------------------------------------------------------------------------------- | ----------------------------------------------------- |
| `400`  | `Validation failed`, with `data.errors`                                                       | An invalid id, a bad query value, or an unknown field |
| `404`  | `The selected job visit was not found. Refresh the visit list and select it again`            | No visit has this id                                  |
| `404`  | `The selected leader note was not found on this visit. Refresh the visit and select it again` | 16.2: the id is not one of the visit's notes          |

## 17. Add Before Photos

The photographs taken before the work. A photo is added in two calls: first get upload URLs (17.1), put the files in S3, then send the keys to the visit (17.2). Only the roofing operative who leads the visit's gang today can call both, the visit must be `planned` or `ongoing`, and its timer must be started and not stopped (section 9). A visit can have at most **20** before photos. They are in `beforePhotos` of the visit (section 3), each a signed URL valid for 5 minutes.

### 17.1 Get Upload URLs

`POST /api/v1/job-visits/:id/before-photos/photo-upload-urls`

Photos do not travel through this API. The file goes straight to a private S3 bucket: send each file to its `uploadUrl` with `PUT` (the body is the file, the `Content-Type` header must be the `contentType` you asked for, and no cookie is sent), then keep the `key` of every photo that uploaded.

```json
{ "photos": [{ "contentType": "image/jpeg" }, { "contentType": "image/png" }] }
```

| Field                  | Type                            | Notes                                 |
| ---------------------- | ------------------------------- | ------------------------------------- |
| `photos`               | `{ contentType }[]`             | Required, from 1 to 20 entries        |
| `photos[].contentType` | `"image/jpeg"` \| `"image/png"` | Required. The file type of that photo |

Success is `200 Photo upload URLs created successfully`:

```json
{
  "photoUploadUrls": [
    {
      "key": "job-visits/<visitId>/before-photos/<uuid>.jpg",
      "uploadUrl": "https://<bucket>.s3.<region>.amazonaws.com/...?X-Amz-Signature=...",
      "expiresInSeconds": 300
    }
  ]
}
```

- The server picks every `key`; you cannot choose a path. The entries come back in the order you asked for them.
- An `uploadUrl` works for 5 minutes. This endpoint stores nothing and does not check the upload or the 20 photo limit: that is checked in 17.2.

### 17.2 Add the Photos to the Visit

`POST /api/v1/job-visits/:id/before-photos`

```json
{ "photos": ["job-visits/<visitId>/before-photos/<uuid>.jpg"] }
```

| Field    | Type       | Notes                                                                                                              |
| -------- | ---------- | ------------------------------------------------------------------------------------------------------------------ |
| `photos` | `string[]` | Required, from 1 to 20 keys given by 17.1 **for this visit**, never URLs, each once. Added after the existing ones |

Success is `201 Job visit before photos added successfully` with `data.jobVisit` in the shape of section 3. The new photos are the last entries of `beforePhotos`. The server refuses any key that was not given by 17.1 for the same visit, so a key of another visit, a made-up path or a URL is a `400`. Nothing is added if any key is refused.

| Status | Message                                                                                                                           | When                                                                                                                                                                                                                                                      |
| ------ | --------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `400`  | `Validation failed`, with `data.errors`                                                                                           | An invalid id, `Photos are required`, `Send at least one photo`, `A photo cannot be empty`, `A maximum of 20 photos can be requested at once` (17.1) or `can be sent at once` (17.2), `Content type must be image/jpeg or image/png`, or an unknown field |
| `403`  | `Only the leader of this gang can upload before photos for its visits`                                                            | 17.1, and the signed-in operative does not lead the visit's gang                                                                                                                                                                                          |
| `403`  | `Only the leader of this gang can add before photos to its visits`                                                                | 17.2, and the signed-in operative does not lead the visit's gang                                                                                                                                                                                          |
| `404`  | `The selected job visit was not found. Refresh the visit list and select it again`                                                | No visit has this id                                                                                                                                                                                                                                      |
| `404`  | `The selected gang was not found. Refresh the gang list and select it again`                                                      | The visit's gang no longer exists                                                                                                                                                                                                                         |
| `400`  | `Before photos can only be uploaded for a planned or ongoing visit`                                                               | 17.1, and the visit is completed, cancelled or postponed                                                                                                                                                                                                  |
| `400`  | `Before photos can only be added to a planned or ongoing visit`                                                                   | 17.2, and the visit is completed, cancelled or postponed                                                                                                                                                                                                  |
| `400`  | `Before photos can only be uploaded while the timer of the visit is started. Start the timer first`                               | 17.1, and no timer is started and not stopped                                                                                                                                                                                                             |
| `400`  | `Before photos can only be added while the timer of the visit is started. Start the timer first`                                  | 17.2, and no timer is started and not stopped                                                                                                                                                                                                             |
| `400`  | `The photos must be the ones uploaded for this visit's before photos. Request upload URLs, upload the photos and send their keys` | 17.2, a key is not one given by 17.1 for this visit, or a key is repeated in the request                                                                                                                                                                  |
| `400`  | `A photo is already on this visit. Upload a new photo`                                                                            | 17.2, a key is already in `beforePhotos`                                                                                                                                                                                                                  |
| `400`  | `A visit can have a maximum of 20 before photos. It has <n>`                                                                      | 17.2, and the visit would have more than 20                                                                                                                                                                                                               |
| `409`  | `The job visit was changed by another request. Please try again`                                                                  | Changed at the same moment: read it again                                                                                                                                                                                                                 |

### 17.3 List the Before Photos

`GET /api/v1/job-visits/:id/before-photos`

Any roofing operative can call it, not only the leader of the gang. Roofing planners get `403`. It works on a visit of any status, with or without a started timer.

| Parameter | Values    | Default |
| --------- | --------- | ------- |
| `page`    | 1 or more | `1`     |
| `limit`   | 1 to 100  | `10`    |

Success is `200 Job visit before photos retrieved successfully` with `data.beforePhotos` and `data.pagination` (`{ page, limit, totalDocuments, totalPages, hasNextPage, hasPrevPage }`). `beforePhotos` is a list of signed URLs valid for 5 minutes, in the order they were added (oldest first). Use each straight in `<img src>`, do not store it, and read again when it expires. A visit without before photos returns an empty `beforePhotos`. An unknown parameter returns `400 Validation failed`.

| Status | Message                                                                            | When                                                            |
| ------ | ---------------------------------------------------------------------------------- | --------------------------------------------------------------- |
| `400`  | `Validation failed`, with `data.errors`                                            | An invalid id, a bad `page` or `limit`, or an unknown parameter |
| `404`  | `The selected job visit was not found. Refresh the visit list and select it again` | No visit has this id                                            |

### 17.4 Delete Before Photos

`DELETE /api/v1/job-visits/:id/before-photos`

Only the roofing operative who leads the visit's gang today can call it, the visit must be `planned` or `ongoing`, and its timer must be started and not stopped, the same as 17.2.

```json
{
  "photos": [
    "https://<bucket>.s3.<region>.amazonaws.com/job-visits/<visitId>/before-photos/<uuid>.jpg?X-Amz-Signature=..."
  ]
}
```

| Field    | Type       | Notes                                                                                                                               |
| -------- | ---------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `photos` | `string[]` | Required, from 1 to 20 entries. Each is the URL exactly as the visit or the list (17.3) returned it. The `key` from 17.1 also works |

Success is `200 Job visit before photos deleted successfully` with `data.jobVisit` in the shape of section 3. The photos are removed from `beforePhotos`, but their files are kept for the visit history (section 26). Nothing is removed if one of them is not on this visit. A photo sent twice counts once. The request carries a JSON body, so send `Content-Type: application/json` with `DELETE`.

| Status | Message                                                                                            | When                                                                                                                                                          |
| ------ | -------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `400`  | `Validation failed`, with `data.errors`                                                            | An invalid id, `Photos are required`, `Send at least one photo`, `A photo cannot be empty`, `A maximum of 20 photos can be sent at once`, or an unknown field |
| `403`  | `Only the leader of this gang can delete before photos from its visits`                            | The signed-in operative does not lead the visit's gang                                                                                                        |
| `404`  | `The selected job visit was not found. Refresh the visit list and select it again`                 | No visit has this id                                                                                                                                          |
| `404`  | `The selected gang was not found. Refresh the gang list and select it again`                       | The visit's gang no longer exists                                                                                                                             |
| `404`  | `A selected before photo was not found on this visit. Refresh the visit and select it again`       | A photo is not one of the visit's before photos                                                                                                               |
| `400`  | `Before photos can only be deleted from a planned or ongoing visit`                                | The visit is completed, cancelled or postponed                                                                                                                |
| `400`  | `Before photos can only be deleted while the timer of the visit is started. Start the timer first` | No timer is started and not stopped                                                                                                                           |
| `409`  | `The job visit was changed by another request. Please try again`                                   | Changed at the same moment: read it again                                                                                                                     |

## 18. Add After Photos

The photographs taken after the work. A photo is added in two calls: first get upload URLs (18.1), put the files in S3, then send the keys to the visit (18.2). Only the roofing operative who leads the visit's gang today can call both, the visit must be `planned` or `ongoing`, and its timer must be started and not stopped (section 9). A visit can have at most **20** after photos. They are in `afterPhotos` of the visit (section 3), each a signed URL valid for 5 minutes.

### 18.1 Get Upload URLs

`POST /api/v1/job-visits/:id/after-photos/photo-upload-urls`

Photos do not travel through this API. The file goes straight to a private S3 bucket: send each file to its `uploadUrl` with `PUT` (the body is the file, the `Content-Type` header must be the `contentType` you asked for, and no cookie is sent), then keep the `key` of every photo that uploaded.

```json
{ "photos": [{ "contentType": "image/jpeg" }, { "contentType": "image/png" }] }
```

| Field                  | Type                            | Notes                                 |
| ---------------------- | ------------------------------- | ------------------------------------- |
| `photos`               | `{ contentType }[]`             | Required, from 1 to 20 entries        |
| `photos[].contentType` | `"image/jpeg"` \| `"image/png"` | Required. The file type of that photo |

Success is `200 Photo upload URLs created successfully`:

```json
{
  "photoUploadUrls": [
    {
      "key": "job-visits/<visitId>/after-photos/<uuid>.jpg",
      "uploadUrl": "https://<bucket>.s3.<region>.amazonaws.com/...?X-Amz-Signature=...",
      "expiresInSeconds": 300
    }
  ]
}
```

- The server picks every `key`; you cannot choose a path. The entries come back in the order you asked for them.
- An `uploadUrl` works for 5 minutes. This endpoint stores nothing and does not check the upload or the 20 photo limit: that is checked in 18.2.

### 18.2 Add the Photos to the Visit

`POST /api/v1/job-visits/:id/after-photos`

```json
{ "photos": ["job-visits/<visitId>/after-photos/<uuid>.jpg"] }
```

| Field    | Type       | Notes                                                                                                              |
| -------- | ---------- | ------------------------------------------------------------------------------------------------------------------ |
| `photos` | `string[]` | Required, from 1 to 20 keys given by 18.1 **for this visit**, never URLs, each once. Added after the existing ones |

Success is `201 Job visit after photos added successfully` with `data.jobVisit` in the shape of section 3. The new photos are the last entries of `afterPhotos`. The server refuses any key that was not given by 18.1 for the same visit, so a key of another visit, a made-up path or a URL is a `400`. Nothing is added if any key is refused.

| Status | Message                                                                                                                          | When                                                                                                                                                                                                                                                      |
| ------ | -------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `400`  | `Validation failed`, with `data.errors`                                                                                          | An invalid id, `Photos are required`, `Send at least one photo`, `A photo cannot be empty`, `A maximum of 20 photos can be requested at once` (18.1) or `can be sent at once` (18.2), `Content type must be image/jpeg or image/png`, or an unknown field |
| `403`  | `Only the leader of this gang can upload after photos for its visits`                                                            | 18.1, and the signed-in operative does not lead the visit's gang                                                                                                                                                                                          |
| `403`  | `Only the leader of this gang can add after photos to its visits`                                                                | 18.2, and the signed-in operative does not lead the visit's gang                                                                                                                                                                                          |
| `404`  | `The selected job visit was not found. Refresh the visit list and select it again`                                               | No visit has this id                                                                                                                                                                                                                                      |
| `404`  | `The selected gang was not found. Refresh the gang list and select it again`                                                     | The visit's gang no longer exists                                                                                                                                                                                                                         |
| `400`  | `After photos can only be uploaded for a planned or ongoing visit`                                                               | 18.1, and the visit is completed, cancelled or postponed                                                                                                                                                                                                  |
| `400`  | `After photos can only be added to a planned or ongoing visit`                                                                   | 18.2, and the visit is completed, cancelled or postponed                                                                                                                                                                                                  |
| `400`  | `After photos can only be uploaded while the timer of the visit is started. Start the timer first`                               | 18.1, and no timer is started and not stopped                                                                                                                                                                                                             |
| `400`  | `After photos can only be added while the timer of the visit is started. Start the timer first`                                  | 18.2, and no timer is started and not stopped                                                                                                                                                                                                             |
| `400`  | `The photos must be the ones uploaded for this visit's after photos. Request upload URLs, upload the photos and send their keys` | 18.2, a key is not one given by 18.1 for this visit, or a key is repeated in the request                                                                                                                                                                  |
| `400`  | `A photo is already on this visit. Upload a new photo`                                                                           | 18.2, a key is already in `afterPhotos`                                                                                                                                                                                                                   |
| `400`  | `A visit can have a maximum of 20 after photos. It has <n>`                                                                      | 18.2, and the visit would have more than 20                                                                                                                                                                                                               |
| `409`  | `The job visit was changed by another request. Please try again`                                                                 | Changed at the same moment: read it again                                                                                                                                                                                                                 |

### 18.3 List the After Photos

`GET /api/v1/job-visits/:id/after-photos`

Any roofing operative can call it, not only the leader of the gang. Roofing planners get `403`. It works on a visit of any status, with or without a started timer.

| Parameter | Values    | Default |
| --------- | --------- | ------- |
| `page`    | 1 or more | `1`     |
| `limit`   | 1 to 100  | `10`    |

Success is `200 Job visit after photos retrieved successfully` with `data.afterPhotos` and `data.pagination` (`{ page, limit, totalDocuments, totalPages, hasNextPage, hasPrevPage }`). `afterPhotos` is a list of signed URLs valid for 5 minutes, in the order they were added (oldest first). Use each straight in `<img src>`, do not store it, and read again when it expires. A visit without after photos returns an empty `afterPhotos`. An unknown parameter returns `400 Validation failed`.

| Status | Message                                                                            | When                                                            |
| ------ | ---------------------------------------------------------------------------------- | --------------------------------------------------------------- |
| `400`  | `Validation failed`, with `data.errors`                                            | An invalid id, a bad `page` or `limit`, or an unknown parameter |
| `404`  | `The selected job visit was not found. Refresh the visit list and select it again` | No visit has this id                                            |

### 18.4 Delete After Photos

`DELETE /api/v1/job-visits/:id/after-photos`

Only the roofing operative who leads the visit's gang today can call it, the visit must be `planned` or `ongoing`, and its timer must be started and not stopped, the same as 18.2.

```json
{
  "photos": [
    "https://<bucket>.s3.<region>.amazonaws.com/job-visits/<visitId>/after-photos/<uuid>.jpg?X-Amz-Signature=..."
  ]
}
```

| Field    | Type       | Notes                                                                                                                               |
| -------- | ---------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `photos` | `string[]` | Required, from 1 to 20 entries. Each is the URL exactly as the visit or the list (18.3) returned it. The `key` from 18.1 also works |

Success is `200 Job visit after photos deleted successfully` with `data.jobVisit` in the shape of section 3. The photos are removed from `afterPhotos`, but their files are kept for the visit history (section 26). Nothing is removed if one of them is not on this visit. A photo sent twice counts once. The request carries a JSON body, so send `Content-Type: application/json` with `DELETE`.

| Status | Message                                                                                           | When                                                                                                                                                          |
| ------ | ------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `400`  | `Validation failed`, with `data.errors`                                                           | An invalid id, `Photos are required`, `Send at least one photo`, `A photo cannot be empty`, `A maximum of 20 photos can be sent at once`, or an unknown field |
| `403`  | `Only the leader of this gang can delete after photos from its visits`                            | The signed-in operative does not lead the visit's gang                                                                                                        |
| `404`  | `The selected job visit was not found. Refresh the visit list and select it again`                | No visit has this id                                                                                                                                          |
| `404`  | `The selected gang was not found. Refresh the gang list and select it again`                      | The visit's gang no longer exists                                                                                                                             |
| `404`  | `A selected after photo was not found on this visit. Refresh the visit and select it again`       | A photo is not one of the visit's after photos                                                                                                                |
| `400`  | `After photos can only be deleted from a planned or ongoing visit`                                | The visit is completed, cancelled or postponed                                                                                                                |
| `400`  | `After photos can only be deleted while the timer of the visit is started. Start the timer first` | No timer is started and not stopped                                                                                                                           |
| `409`  | `The job visit was changed by another request. Please try again`                                  | Changed at the same moment: read it again                                                                                                                     |

## 19. Summary

A visit has one `summary`: a text the gang leader writes about the visit. `jobVisit.summary` is `null` until it is written. The leader can add, change and delete it only on a `planned` or `ongoing` visit while the timer is started and not stopped (paused counts as started), the same as the notes. Once the timers are stopped it can no longer be changed, and **the visit cannot be completed (section 21) until the summary is added**. Reading it (19.2) works at any time. Every API here is for the roofing operative who leads the visit's gang today, **including the read**: other operatives and planners get `403`.

### 19.1 Add the Summary

`POST /api/v1/job-visits/:id/summary`

```json
{
  "summary": "Replaced 12 slates on the north slope. Ridge needs a return visit."
}
```

| Field     | Type     | Notes                                                                    |
| --------- | -------- | ------------------------------------------------------------------------ |
| `summary` | `string` | Required, trimmed, from 1 to 5000 characters. Unknown fields are refused |

Success is `201 Job visit summary added successfully` with `data.jobVisit` in the shape of section 3.

### 19.2 Get the Summary

`GET /api/v1/job-visits/:id/summary`

Success is `200 Job visit summary retrieved successfully` with `data.summary`: the text, or `null` when the visit has none.

### 19.3 Change the Summary

`PATCH /api/v1/job-visits/:id/summary`

The body is the same as 19.1 and replaces the whole summary. Success is `200 Job visit summary changed successfully` with `data.jobVisit`.

### 19.4 Delete the Summary

`DELETE /api/v1/job-visits/:id/summary`

No body. The summary goes back to `null`. Success is `200 Job visit summary deleted successfully` with `data.jobVisit`.

| Status | Message                                                                                      | When                                                                                                     |
| ------ | -------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| `400`  | `Validation failed`, with `data.errors`                                                      | An invalid id, `Summary is required`, `Summary cannot be more than 5000 characters`, or an unknown field |
| `403`  | `Only the leader of this gang can add a summary to its visits`                               | 19.1, the signed-in operative does not lead the visit's gang                                             |
| `403`  | `Only the leader of this gang can see the summary of its visits`                             | 19.2, same                                                                                               |
| `403`  | `Only the leader of this gang can change the summary of its visits`                          | 19.3, same                                                                                               |
| `403`  | `Only the leader of this gang can delete the summary of its visits`                          | 19.4, same                                                                                               |
| `404`  | `The selected job visit was not found. Refresh the visit list and select it again`           | No visit has this id                                                                                     |
| `404`  | `The selected gang was not found. Refresh the gang list and select it again`                 | The visit's gang no longer exists                                                                        |
| `400`  | `This visit already has a summary. Update it instead`                                        | 19.1, the visit already has a summary                                                                    |
| `404`  | `This visit has no summary. Add one first`                                                   | 19.3 or 19.4, the visit has no summary                                                                   |
| `400`  | `A summary can only be added to a planned or ongoing visit`                                  | 19.1, the visit is completed, cancelled or postponed                                                     |
| `400`  | `A summary can only be added while the timer of the visit is started. Start the timer first` | 19.1, no timer is started and not stopped                                                                |
| `400`  | `The summary can only be changed on a planned or ongoing visit`                              | 19.3, the visit is completed, cancelled or postponed                                                     |
| `400`  | `The summary can only be changed while the timer of the visit is started`                    | 19.3, no timer is started and not stopped                                                                |
| `400`  | `The summary can only be deleted from a planned or ongoing visit`                            | 19.4, the visit is completed, cancelled or postponed                                                     |
| `400`  | `The summary can only be deleted while the timer of the visit is started`                    | 19.4, no timer is started and not stopped                                                                |
| `409`  | `The job visit was changed by another request. Please try again`                             | Changed at the same moment: read it again                                                                |

## 20. SOR Quantities

When a visit is created, every SOR line of the job's contract is copied onto it with `quantity: 0`. The copy never changes when the contract does. For a job without a contract SOR does not apply: the list returns `data.sorLines: null` and `data.pagination: null`. An empty array means a search or page matched nothing.

### 20.1 List the SOR Lines

`GET /api/v1/job-visits/:id/sor-lines`, for a roofing planner, or the roofing operative who leads the visit's gang today. Every query parameter is optional.

| Parameter | Values    | Default | Notes                                         |
| --------- | --------- | ------- | --------------------------------------------- |
| `search`  | text      |         | Matches the code or description, case ignored |
| `page`    | 1 or more | `1`     |                                               |
| `limit`   | 1 to 100  | `10`    |                                               |

Each line has `sorLineId` (the SOR line it was copied from), `contractSorLineId` and `isExtra`. `isExtra: true` marks a line that is not on the contract, and its `contractSorLineId` is `null`; every line copied from the contract has `isExtra: false`. Extra lines are added with 20.4.

The lines are in contract order. **A roofing operative gets no `rateInPence`**, here or in 20.2: only a planner sees rates. `data.pagination` is `{ page, limit, totalDocuments, totalPages, hasNextPage, hasPrevPage }`.

```json
{
  "status": "success",
  "message": "Job visit SOR lines retrieved successfully",
  "data": {
    "sorLines": [
      {
        "sorLineId": "6755e5a6e4b0a1b2c3d4e900",
        "contractSorLineId": "6755e5a6e4b0a1b2c3d4e600",
        "isExtra": false,
        "code": "RF-2190",
        "description": "Ridge tiles re-bed",
        "unit": "M",
        "rateInPence": 1850,
        "quantity": 0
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

### 20.2 Record a Quantity

`PATCH /api/v1/job-visits/:id/sor-lines/:lineId`, only for the leader of the visit's gang, on a `planned` or `ongoing` visit whose timer is started and not stopped.

`:lineId` is the line's `contractSorLineId` when `isExtra` is `false`, and its `sorLineId` when `isExtra` is `true`.

| Field      | Type     | Notes                                                                                              |
| ---------- | -------- | -------------------------------------------------------------------------------------------------- |
| `quantity` | `number` | Required, from 0 to 1000000, in the line's unit. It replaces the saved value; send `0` to clear it |

Success is `200 Job visit SOR quantity recorded successfully` with `data.sorLine`, in the shape shown in 20.1, without `rateInPence`. Saving a quantity also updates the visit's `totalSorValueInPence` (section 3), which this response does not include. Quantities are not needed to complete the visit.

| Status | Message                                                                                              | When                                                                                                                    |
| ------ | ---------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `400`  | `Validation failed`, with `data.errors`                                                              | An invalid id, `Quantity must be a number`, `Quantity cannot be negative`, `Quantity is too large`, or an unknown field |
| `403`  | `Only the leader of this gang can see the SOR lines of its visits`                                   | 20.1, an operative who does not lead the visit's gang                                                                   |
| `403`  | `Only the leader of this gang can record SOR quantities on its visits`                               | 20.2, same                                                                                                              |
| `404`  | `The selected job visit was not found. Refresh the visit list and select it again`                   | No visit has this id                                                                                                    |
| `404`  | `The selected gang was not found. Refresh the gang list and select it again`                         | The visit's gang no longer exists                                                                                       |
| `404`  | `The selected SOR line was not found on this visit. Refresh the visit and select it again`           | 20.2, the line is not on this visit                                                                                     |
| `400`  | `SOR quantities can only be recorded on a planned or ongoing visit`                                  | 20.2, the visit is completed, cancelled or postponed                                                                    |
| `400`  | `SOR quantities can only be recorded while the timer of the visit is started. Start the timer first` | 20.2, no timer is started and not stopped                                                                               |
| `409`  | `The job visit was changed by another request. Please try again`                                     | Changed at the same moment: read it again                                                                               |

### 20.3 List the SOR Lines Not on the Visit

`GET /api/v1/job-visits/:id/sor-lines/available`, only for the roofing operative who leads the visit's gang today. It takes `search`, `page` and `limit` as in 20.1.

It returns the **active** SOR lines of the job's company that are not on the visit, ordered by code. Each has `_id` (the SOR line id), `code`, `description` and `unit`, and no rate. For a job without a contract, `data.sorLines` and `data.pagination` are `null`. To add some of them to the visit, use 20.4.

Success is `200 Available SOR lines retrieved successfully` with `data.sorLines` and `data.pagination`. The `403` and `404` messages are those of 20.1 for the leader, the visit and the gang, plus `404 The selected job was not found. Refresh the job list and select it again`.

### 20.4 Add Extra SOR Lines

`POST /api/v1/job-visits/:id/sor-lines`, only for the leader of the visit's gang, on a `planned` or `ongoing` visit whose timer is started and not stopped. It adds SOR lines that are not on the contract.

```json
{ "sorLineIds": ["6755e5a6e4b0a1b2c3d4e900"] }
```

`sorLineIds` are SOR line ids from 20.3: at least one, at most 100, no duplicates. Each is copied onto the visit with `isExtra: true`, `contractSorLineId: null` and `quantity: 0`. Record its quantity with 20.2. Success is `201 SOR lines added to the job visit successfully` with `data.sorLines` (the added lines, without rates). Either every line is added or none is.

| Status | Message                                                                                                       | When                                           |
| ------ | ------------------------------------------------------------------------------------------------------------- | ---------------------------------------------- |
| `403`  | `Only the leader of this gang can add SOR lines to its visits`                                                | Not the leader of the visit's gang             |
| `400`  | `SOR lines can only be added to a planned or ongoing visit`                                                   | The visit is completed, cancelled or postponed |
| `400`  | `SOR lines can only be added while the timer of the visit is started. Start the timer first`                  | No timer is started and not stopped            |
| `400`  | `SOR lines cannot be added to this visit because its job has no contract`                                     | The job has no contract                        |
| `400`  | `The SOR lines <codes> are already on this visit`, with `data.sorLineIds`                                     | A line is already on the visit                 |
| `404`  | `One or more of the selected SOR lines were not found. Refresh the SOR line list and select them again`       | An id matches no SOR line                      |
| `400`  | `The SOR lines <codes> cannot be added. Select only active SOR lines of the job's company`, `data.sorLineIds` | Inactive, or of another company                |
| `409`  | `The job visit was changed by another request. Please try again`                                              | Changed at the same moment: read it again      |

A missing visit, gang or job returns the `404` messages of 20.1 and 20.3. Body messages: `Select at least one SOR line`, `Too many SOR lines at once`, `Duplicate SOR line IDs are not allowed`, `Invalid SOR line ID format`.

## 21. Complete a Visit

`POST /api/v1/job-visits/:id/complete`, only for the roofing operative who leads the visit's gang today, on an `ongoing` visit.

| Field         | Type     | Notes                                                                                                              |
| ------------- | -------- | ------------------------------------------------------------------------------------------------------------------ |
| `type`        | `string` | Required: `completed`, `temporaryFix`, `variationRequired`, `scaffoldingRequired`, `noAccess`, `unsafe` or `other` |
| `description` | `string` | Required, not empty, at most 2000 characters                                                                       |

```json
{ "type": "completed", "description": "Tiles replaced and site cleared" }
```

With `type: "completed"` the visit must also have material used recorded with an amount above 0 and, on a contract job, a quantity above 0 on at least one SOR line. Record both before calling this API. The other outcome types need neither. A variation visit (`variationDetails.isVariationVisit`) needs the material but no SOR quantity, as the variation's price is what the client is charged for it.

The status becomes `completed` for every outcome type, `outcome` is saved, every timer still running or paused is stopped at the same moment, and the labour cost is worked out (section 3; this response does not include it). A completed visit cannot be changed again: its SOR quantities, extra SOR lines and material used are locked. Success is `200 Job visit completed successfully` with `data.jobVisit`. Then upload the branded PDF as described after the errors below.

| Status | Message                                                                                                             | When                                               |
| ------ | ------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------- |
| `403`  | `Only the leader of this gang can complete its visits`                                                              | Not the leader of the visit's gang                 |
| `400`  | `Only an ongoing visit can be completed. Start the timer of a planned visit first`                                  | The visit is not `ongoing`                         |
| `400`  | `This visit is blocked because a critical safety question was answered no. Contact the planner to remove the block` | The visit is blocked                               |
| `400`  | `Submit the arrival at the field first. Work on a visit can only be recorded after the gang has arrived`            | No arrival submitted                               |
| `400`  | `The visit cannot be completed until every risk assessment question is answered`                                    | A question has no answer                           |
| `400`  | `The visit cannot be completed until at least one before photo is added`                                            | No before photo                                    |
| `400`  | `The visit cannot be completed until at least one after photo is added`                                             | No after photo                                     |
| `400`  | `The visit cannot be completed until the summary is added`                                                          | No summary                                         |
| `400`  | `The visit cannot be completed until the material used is recorded`                                                 | Outcome `completed`, no material                   |
| `400`  | `The visit cannot be completed until the quantity of at least one SOR line is recorded`                             | Outcome `completed`, contract job, no SOR quantity |
| `409`  | `The job visit was changed by another request. Please try again`                                                    | Changed at the same moment: read it again          |

A missing visit or gang returns the usual `404` messages.

After a successful complete, call these in order:

1. `POST /api/v1/job-visits/:id/branded-pdf/upload-url` to get the upload URL.
2. `PUT` the PDF to that URL.
3. `POST /api/v1/job-visits/:id/branded-pdf` with the `key`.

If one of these fails, start again from step 1. Do not call complete again: the visit is already `completed`.

### Upload the Branded PDF

`POST /api/v1/job-visits/:id/branded-pdf/upload-url`, no body, only for the roofing operative who leads the visit's gang today, on a `completed` visit whose PDF is not saved yet. Success is `200 Branded PDF upload URL created successfully` with `data.pdfUploadUrl`:

```json
{
  "key": "job-visits/6650f1a2b3c4d5e6f7a8b9c0/branded-pdf.pdf",
  "uploadUrl": "https://<bucket>.s3.<region>.amazonaws.com/job-visits/...",
  "expiresInSeconds": 300
}
```

`PUT` the file to `uploadUrl` with the headers `Content-Type: application/pdf` and `If-None-Match: *`; S3 refuses an upload without `If-None-Match`. The PDF can be uploaded only once: when S3 answers `412 Precondition Failed`, the file is already there, so do not upload it again, only save the key. The URL works for 5 minutes; call this API again for a new one. After S3 answers the `PUT` with `200`, save the key with the API below.

| Status | Message                                                               | When                               |
| ------ | --------------------------------------------------------------------- | ---------------------------------- |
| `403`  | `Only the leader of this gang can save the branded PDF of its visits` | Not the leader of the visit's gang |
| `400`  | `The branded PDF can only be saved on a completed visit`              | The visit is not `completed`       |
| `400`  | `The branded PDF is already saved for this visit`                     | Saved before                       |

A missing visit or gang returns the usual `404` messages.

### Save the Branded PDF

`POST /api/v1/job-visits/:id/branded-pdf`, only for the roofing operative who leads the visit's gang today, on a `completed` visit, once.

```json
{ "key": "job-visits/6650f1a2b3c4d5e6f7a8b9c0/branded-pdf.pdf" }
```

`key` is `data.pdfUploadUrl.key` of the upload URL response. The API does not check that the file is in S3, so send it only after a successful upload. Success is `200 Branded PDF saved successfully` with `data.jobVisit`.

Every visit response then has `isPdfGenerated: true` and `brandedPdf`, a presigned read URL valid for 5 minutes. Before that they are `false` and `null`.

| Status | Message                                                                                | When                                      |
| ------ | -------------------------------------------------------------------------------------- | ----------------------------------------- |
| `400`  | `Key is required`                                                                      | No `key`                                  |
| `403`  | `Only the leader of this gang can save the branded PDF of its visits`                  | Not the leader of the visit's gang        |
| `400`  | `The branded PDF can only be saved on a completed visit`                               | The visit is not `completed`              |
| `400`  | `The key must be the one of this visit's branded PDF. Upload the PDF and send its key` | Another key                               |
| `400`  | `The branded PDF is already saved for this visit`                                      | Saved before                              |
| `409`  | `The job visit was changed by another request. Please try again`                       | Changed at the same moment: read it again |

A missing visit or gang returns the usual `404` messages.

### View the Branded PDF

`GET /api/v1/job-visits/:id/branded-pdf`, for a roofing planner or roofing operative. Success is `200 Branded PDF retrieved successfully` with `data.pdfUrl`, a presigned read URL valid for 5 minutes. Open it straight away and do not store it.

| Status | Message                                  | When             |
| ------ | ---------------------------------------- | ---------------- |
| `404`  | `No branded PDF is saved for this visit` | No PDF saved yet |

A missing visit returns the usual `404` message.

## 22. Cancel or Postpone a Visit

`PATCH /api/v1/job-visits/:id/status`, for roofing planners.

```json
{ "status": "postponed", "description": "Client asked to move it to next week" }
```

| Field         | Type     | Notes                                               |
| ------------- | -------- | --------------------------------------------------- |
| `status`      | `string` | Required: `cancelled` or `postponed`                |
| `description` | `string` | Required reason, not empty, at most 2000 characters |

A `planned` or `ongoing` visit can be cancelled or postponed; a `postponed` one can only be cancelled. No timer may be running or paused. The response's `outcome` has `type` (the new status), `description`, `recordedByUserId` and `recordedAt`. Success is `200 Job visit status changed successfully` with `data.jobVisit`. A postponed visit can be planned again (section 23).

| Status | Message                                                                                                     | When                                      |
| ------ | ----------------------------------------------------------------------------------------------------------- | ----------------------------------------- |
| `400`  | `A <current status> visit cannot be <new status>`                                                           | The current status does not allow it      |
| `400`  | `A visit with a running or paused timer cannot be <new status>. Ask the gang leader to complete it instead` | A timer is open                           |
| `404`  | `The selected job visit was not found. Refresh the visit list and select it again`                          | No visit has this id                      |
| `409`  | `The job visit was changed by another request. Please try again`                                            | Changed at the same moment: read it again |

## 23. Plan a Postponed Visit Again

`PATCH /api/v1/job-visits/:id/reschedule`, for roofing planners.

```json
{ "visitDate": "2027-01-18" }
```

The visit becomes `planned` on the new date: `outcome` is cleared, `visitNumber` is the next one of the gang's new day and `isOutOfRange` is worked out again. The postpone reason stays in the audit log. The new day must be after the current visit date and today or later. Success is `200 Job visit planned again successfully` with `data.jobVisit`.

| Status | Message                                                                                  | When                                                                          |
| ------ | ---------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| `400`  | `Validation failed`, with `data.errors`                                                  | An invalid id or `visitDate`                                                  |
| `400`  | `Only a postponed visit can be planned again`                                            | Any other status                                                              |
| `400`  | `A visit that was already worked on cannot be planned again. Create a new visit instead` | Its timers were started before it was postponed                               |
| `400`  | `The new visit date must be after the current visit date (<YYYY-MM-DD>)`                 | The same or an earlier day                                                    |
| `400`  | `A visit cannot be moved to the past. Select today or a future date`                     | A past day                                                                    |
| `400`  | `The job is no longer allocated to the gang of this visit. Create a new visit instead`   | The job was moved or unassigned                                               |
| `400`  | `Gang <code> is inactive and cannot take a visit. Make the gang active first`            | Inactive gang                                                                 |
| `404`  | `The selected job visit was not found. Refresh the visit list and select it again`       | No visit has this id (also for a missing job or gang, with their own message) |
| `409`  | `The job visit was changed by another request. Please try again`                         | Changed at the same moment                                                    |
| `409`  | `Another visit was added to this gang's day at the same moment. Please try again`        | The new day's numbers were taken                                              |

## 24. Arrive at the Field

`POST /api/v1/job-visits/:id/arrived-at-field`, no request body, only for the roofing operative who leads the visit's gang today, on an `ongoing` visit.

The order is: start the timers at HQ (section 9), travel, submit the arrival, then work. The server saves its own time in `arrivedAtFieldAt`, once per visit. It cannot be changed. Success is `200 Arrival at the field submitted successfully` with `data.jobVisit`.

| Status | Message                                                                                                        | When                                      |
| ------ | -------------------------------------------------------------------------------------------------------------- | ----------------------------------------- |
| `403`  | `Only the leader of this gang can submit its arrival at the field`                                             | Not the leader of the visit's gang        |
| `400`  | `The arrival at the field can only be submitted on an ongoing visit. Start the timer of a planned visit first` | The visit is not `ongoing`                |
| `400`  | `The arrival at the field is already submitted for this visit`                                                 | Submitted before                          |
| `409`  | `The job visit was changed by another request. Please try again`                                               | Changed at the same moment: read it again |

A missing visit or gang returns the usual `404` messages.

### Refused Until the Arrival Is Submitted

These return `400` with `Submit the arrival at the field first. Work on a visit can only be recorded after the gang has arrived`:

- Answering a risk assessment question, changing an answer and getting its photo upload URLs (sections 11 to 13).
- Adding, changing and deleting your own questions and method statement steps (section 14).
- Leader notes: image upload URLs, add, change and delete (section 15).
- Before and after photos: upload URLs, add and delete (sections 17 and 18).
- The summary: add, change and delete (section 19).
- SOR quantities and extra SOR lines (section 20).
- Completing the visit (section 21).
- Recording or changing the material used (see the [Van Stock guide](./vanStockApiIntegrationGuide.md)).

### Safety Questions Come First

After the arrival, every risk assessment question must be answered (`yes` or `no`) before leader notes (section 15), before and after photos (sections 17 and 18), the summary (section 19), SOR quantities and extra lines (section 20) and material used can be recorded. Until then they return `400` with `Answer every safety question first. Notes, photos, SOR quantities, material and the summary can only be recorded after that`. Your own questions and method statement steps (section 14) are part of the RAMS, so they are allowed. Adding a new question blocks the other work again until it is answered.

### Then the Before Photos

After the safety questions, at least one before photo must be added (section 17) before after photos (section 18), leader notes (section 15), the summary (section 19), SOR quantities and extra lines (section 20) and material used can be recorded. Until then they return `400` with `Add at least one before photo first. After photos, leader notes, SOR quantities, material and the summary can only be recorded after that`. Deleting the last before photo blocks them again.

Reading the visit and its lists, and pausing, resuming and left early, do not need the arrival.

## Planner Block

A "No" answer to a question with `isCritical: true`, first given or changed from "Yes", blocks the visit. Every visit response has `plannerBlock`:

```json
{
  "status": "blocked",
  "reason": "Critical safety question answered no: Is the roof safe to access?"
}
```

`status` is `blocked` or `unblocked`; `reason` is `null` while unblocked. The running timers are paused, as for any "No".

While blocked, these return `400 This visit is blocked because a critical safety question was answered no. Contact the planner to remove the block`: starting and resuming timers, answering or changing safety questions and their photo upload URLs, own questions and method steps, leader notes, before and after photos, summary, SOR, material and completing the visit. Reading the visit, pausing, and a member leaving early still work.

### Remove the Block

`POST /api/v1/job-visits/:id/unblock`, only for a roofing planner, with no request body. Success is `200 Job visit unblocked successfully` with `data.jobVisit`. The answer stays "No" and the timers stay paused until the gang leader resumes them.

| Status | Message                                                          | When                       |
| ------ | ---------------------------------------------------------------- | -------------------------- |
| `400`  | `This visit is not blocked`                                      | The visit is not blocked   |
| `409`  | `The job visit was changed by another request. Please try again` | Changed at the same moment |

A missing visit returns the usual `404` message.

## 25. Correct a Person's Start or End Time

`PATCH /api/v1/job-visits/:id/timers/:userId`, only for a roofing planner. `:userId` is the person's id. One person per call.

Times can be changed only when **no timer of the visit is running or paused**, for any member, not only the one being changed. Disable editing while any `visitTimeSheet` entry has a `startedAt` and no `endedAt`. Timers stop when a member leaves early (section 10) or the visit is completed (section 21).

```json
{
  "startedAt": "2026-01-10T07:30:00+00:00",
  "endedAt": "2026-01-10T16:00:00+00:00",
  "reason": "The leader started the timers late"
}
```

Send `startedAt`, `endedAt` or both, each a date and time with its offset. `reason` is required, at most 2000 characters. Only these two times change: `startedAt` with the `occurredAt` of the `start` event, and `endedAt` with the `occurredAt` of the `end` event. Pauses, resumes and the arrival cannot be changed. `totalMinutesWorked` is worked out again from the new times, and on a completed visit so is the labour cost (section 3). Success is `200 Job visit times changed successfully` with `data.jobVisit`.

The rules of a new time:

- It is on the visit date, between 00:01 and 23:59 UK time, and not in the future.
- It does not cross the arrival at the field, a pause or a resume. So a start stays before the first of them, and an end stays after the last.
- The start is before the end.
- The person's time does not overlap their time on another visit.

Each change is added to the `corrections` of the time sheet entry: `{ previousStartedAt, startedAt, previousEndedAt, endedAt, reason, byUserDetails, correctedAt }`. The two fields of a time that was not changed are `null`. A branded PDF already saved is not changed.

| Status | Message                                                                                                                    | When                                      |
| ------ | -------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------- |
| `400`  | `Reason is required`                                                                                                       | No reason                                 |
| `400`  | `Reason cannot be longer than 2000 characters`                                                                             | Too long                                  |
| `400`  | `Send a new start time, a new end time or both`                                                                            | Neither time                              |
| `400`  | `Start time must be a date and time with its offset` (the same for `End time`)                                             | Wrong format                              |
| `400`  | `A timer of this visit is still running or paused, so its times cannot be changed. Try again after every timer is stopped` | Any timer of the visit is not stopped     |
| `400`  | `The timer of <full name> has not been started on this visit`                                                              | The person has no timer                   |
| `400`  | `The new times are the same as the saved times`                                                                            | Nothing to change                         |
| `400`  | `The start time must be on the visit date (<YYYY-MM-DD>), between 00:01 and 23:59 UK time`                                 | Outside the visit date (same for `end`)   |
| `400`  | `The start time cannot be in the future`                                                                                   | A later time (same for `end`)             |
| `400`  | `The start time cannot cross the arrival at the field, a pause or a resume`                                                | Crosses one of them (same for `end`)      |
| `400`  | `The start time must be before the end time`                                                                               | Start on or after the end                 |
| `400`  | `The times of <full name> would overlap their time on another visit (visit <n> on <YYYY-MM-DD>)`                           | Overlap                                   |
| `409`  | `The job visit was changed by another request. Please try again`                                                           | Changed at the same moment: read it again |

A missing visit or user returns the usual `404` messages.

Once any time sheet of the visit is approved (section 29), no time of the visit can be corrected: `400 A time sheet of this visit is approved, so the visit is locked and its times cannot be changed`.

## 26. Visit History

`GET /api/v1/job-visits/:id/history` lists what happened on one visit, newest first. A roofing planner can read the history of any visit. A roofing operative can read it only for a visit of the gang they lead today. Types are in [`jobVisitResponseType.ts`](../../src/response-types/jobVisitResponseType.ts) (API 53).

Every change of a visit adds one entry: who did it, when, the old value and the new value. Entries are never edited or deleted. A request that changes nothing, or that is refused, adds none. Changes made before the history existed are not in it, so the list of an old visit can be empty.

| Query parameter | Type                          | Default     |
| --------------- | ----------------------------- | ----------- |
| `action`        | One action of the table below | All actions |
| `page`          | Whole number, 1 or more       | `1`         |
| `limit`         | Whole number, 1 to 100        | `10`        |
| `sortBy`        | `createdAt`                   | `createdAt` |
| `sortOrder`     | `asc` or `desc`               | `desc`      |

```json
{
  "status": "success",
  "message": "Job visit history retrieved successfully",
  "data": {
    "jobVisitHistories": [
      {
        "_id": "6790a1f2c4b5d6e7f8a9b0c1",
        "jobVisitId": "6790a1f2c4b5d6e7f8a9b0c2",
        "action": "summaryChanged",
        "changes": [
          {
            "field": "summary",
            "itemId": null,
            "itemLabel": null,
            "from": "Replaced 4 tiles",
            "to": "Replaced 6 tiles"
          }
        ],
        "reason": null,
        "byUserDetails": {
          "_id": "6790a1f2c4b5d6e7f8a9b0c3",
          "fullName": "Sam Carter",
          "employeeId": "EMP-004",
          "role": "roofingOperative"
        },
        "createdAt": "2026-01-10T15:02:11.000Z"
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

- `createdAt` is when it happened, in UTC.
- `byUserDetails` is `null` if the user no longer exists.
- `reason` is set for a pause (the pause reason), a cancel or postpone (the description) and a time correction. Otherwise it is `null`.

### 26.1 Actions

| `action`                                                                             | Done by | What happened                                |
| ------------------------------------------------------------------------------------ | ------- | -------------------------------------------- |
| `created`, `updated`, `deleted`                                                      | Planner | The visit (sections 3, 6 and 7)              |
| `cancelled`, `postponed`, `rescheduled`                                              | Planner | Sections 22 and 23                           |
| `timesCorrected`                                                                     | Planner | A person's start or end time (section 25)    |
| `timeSheetApproved`                                                                  | Planner | A person's time was approved (section 29)    |
| `unblocked`                                                                          | Planner | The planner block was removed                |
| `timersStarted`, `timersPaused`, `timersResumed`                                     | Leader  | Everyone's timer (section 9)                 |
| `timerPaused`, `timerResumed`, `timerStoppedEarly`                                   | Leader  | One person's timer (section 10)              |
| `arrivedAtField`                                                                     | Leader  | Section 24                                   |
| `scaffoldingRequested`                                                               | Leader  | Section 30                                   |
| `variationSubmitted`, `variationChanged`, `variationDeleted`                         | Leader  | Section 31                                   |
| `variationRejected`                                                                  | Planner | Section 31.5                                 |
| `variationPdfSaved`                                                                  | Planner | Section 31.7                                 |
| `variationSubmittedInConnect`                                                        | Planner | Section 31.8                                 |
| `variationApproved`                                                                  | Planner | Section 31.9                                 |
| `variationRequiresNewVisitSet`                                                       | Planner | Section 31.11                                |
| `riskAssessmentAnswered`, `riskAssessmentAnswerChanged`                              | Leader  | An answer or its photos (sections 11 and 13) |
| `riskAssessmentAdded`, `riskAssessmentChanged`, `riskAssessmentDeleted`              | Leader  | A question of this visit only (section 14)   |
| `methodStatementAdded`, `methodStatementChanged`, `methodStatementDeleted`           | Leader  | A step of this visit only (section 14)       |
| `leaderNoteAdded`, `leaderNoteChanged`, `leaderNoteDeleted`                          | Leader  | Section 15                                   |
| `beforePhotosAdded`, `beforePhotosDeleted`, `afterPhotosAdded`, `afterPhotosDeleted` | Leader  | Sections 17 and 18                           |
| `summaryAdded`, `summaryChanged`, `summaryDeleted`                                   | Leader  | Section 19                                   |
| `sorQuantityRecorded`, `sorLinesAdded`                                               | Leader  | Section 20                                   |
| `materialRecorded`                                                                   | Leader  | Material used on the visit saved or changed  |
| `completed`, `brandedPdfSaved`                                                       | Leader  | Section 21                                   |

One request is one entry, even when it changes several things. For example, an answer of `no` also pauses the running timers, and both are changes of the same entry.

### 26.2 Changes

Each item of `changes` is `{ field, itemId, itemLabel, from, to }`. `from` is `null` when there was no value before, and `to` is `null` when the value was removed.

| What changed               | `field`                                                                                                                                                                                                  | `itemId` and `itemLabel` | `from` and `to`                           |
| -------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------ | ----------------------------------------- |
| A value of the visit       | `title`, `visitDate`, `visitNumber`, `isOutOfRange`, `notes`, `status`, `outcome`, `plannerBlock`, `ramsCompleted`, `scaffoldingRequired`, `arrivedAtFieldAt`, `summary`, `brandedPdf`, `isPdfGenerated` | Both `null`              | The old and the new value                 |
| A photo added or removed   | `beforePhotos` or `afterPhotos`                                                                                                                                                                          | Both `null`              | One change per photo                      |
| An item added or removed   | `methodStatements`, `riskAssessments`, `leaderNotes`, `variations`, `sorLines`, `materialsUsed` or `visitTimeSheet`                                                                                      | The item's id and name   | The whole item                            |
| A value inside an item     | The list and the value, e.g. `riskAssessments.answer`, `sorLines.quantity`, `visitTimeSheet.startedAt`, `visitTimeSheet.totalMinutesWorked`                                                              | The item's id and name   | The old and the new value                 |
| A new pause, resume or end | `visitTimeSheet.events`                                                                                                                                                                                  | The person's id and name | `from: null`, `to` is the new timer event |

- The name of an item is kept on the entry, so it stays readable after the item is deleted: a question's text, a step's, note's or variation's title, an SOR line's code, a material's title, or the person's full name.
- An older entry can have the value `variation`, saved when a visit had only one variation.
- A `created` or `deleted` entry lists only `title`, `visitDate`, `visitNumber`, `status` and `notes`.
- **Files are signed URLs.** The photos in `beforePhotos`, `afterPhotos`, `riskAssessments.photos`, `leaderNotes.images`, `variations.images`, `variations.rejectionProofs`, `variations.pdf`, the file in `brandedPdf`, and the photos or images inside a whole question, note or variation are presigned URLs valid for 5 minutes. A removed photo can still be opened here.
- Rates and prices are never in the history.

### 26.3 Errors

| Status | Message                                                                            | When                                                                 |
| ------ | ---------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| `400`  | `Validation failed`                                                                | An unknown query parameter or a wrong value, see `data.errors`       |
| `403`  | `Only the leader of this gang can see the history of its visits`                   | The signed-in operative does not lead the visit's gang today         |
| `404`  | `The selected job visit was not found. Refresh the visit list and select it again` | No visit has this id. For an operative this includes a deleted visit |
| `404`  | `The selected gang was not found. Refresh the gang list and select it again`       | An operative, and the visit's gang no longer exists                  |

A planner can still read the history of a deleted visit by its id.

## 27. Time Sheet Stats

`GET /api/v1/job-visits/stats/overview` returns the numbers for the cards above the time sheet list. Only for a roofing planner. It takes no parameters: the numbers cover every visit of every gang, over all time. Types are in [`jobVisitResponseType.ts`](../../src/response-types/jobVisitResponseType.ts) (API 54).

```json
{
  "status": "success",
  "message": "Job visit stats retrieved successfully",
  "data": {
    "totalMinutesWorked": 2530,
    "operativesCount": 6,
    "visitsCount": 18,
    "runningTimersCount": 2
  }
}
```

| Field                | Meaning                                                                                                                    |
| -------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| `totalMinutesWorked` | The `totalMinutesWorked` of every person on every visit, added up. Three people on a 53-minute visit add 159               |
| `operativesCount`    | Different people with a timer on any visit, each counted once                                                              |
| `visitsCount`        | Visits with at least one timer. A visit nobody has started is not counted, so this can be lower than the total of the list |
| `runningTimersCount` | Timers running or paused, counted per person per visit. Their time is not in the total until they stop                     |

Every number is `0` when no timer was ever started.

| Status | Message                                             | When                  |
| ------ | --------------------------------------------------- | --------------------- |
| `401`  | `You are not logged in. Please sign in to continue` | Not signed in         |
| `403`  | `You do not have permission to perform this action` | Not a roofing planner |

## 28. Time Sheet Stats of One Visit

`GET /api/v1/job-visits/:id/stats/overview` returns the numbers for the cards on one visit's time sheet page. Only for a roofing planner. Types are in [`jobVisitResponseType.ts`](../../src/response-types/jobVisitResponseType.ts) (API 55).

```json
{
  "status": "success",
  "message": "Job visit stats retrieved successfully",
  "data": {
    "totalMinutesWorked": 159,
    "totalMinutesPaused": 0,
    "operativesCount": 3,
    "runningTimersCount": 0
  }
}
```

| Field                | Meaning                                                                                                      |
| -------------------- | ------------------------------------------------------------------------------------------------------------ |
| `totalMinutesWorked` | The time worked by everyone on this visit, pauses left out. Three people who each worked 53 minutes make 159 |
| `totalMinutesPaused` | The time everyone's timer was paused, added up the same way                                                  |
| `operativesCount`    | People with a timer on this visit                                                                            |
| `runningTimersCount` | Timers running or paused. Their time is in neither total until they stop                                     |

Every number is `0` on a visit nobody has started.

| Status | Message                                                                            | When                  |
| ------ | ---------------------------------------------------------------------------------- | --------------------- |
| `400`  | `Validation failed`, message `Invalid job visit ID format`                         | `:id` is not an id    |
| `401`  | `You are not logged in. Please sign in to continue`                                | Not signed in         |
| `403`  | `You do not have permission to perform this action`                                | Not a roofing planner |
| `404`  | `The selected job visit was not found. Refresh the visit list and select it again` | No visit has this id  |

## 29. Approve a Person's Time Sheet

`POST /api/v1/job-visits/:id/timers/:userId/approve`, only for a roofing planner. `:userId` is the person's id. One person per call. Types are in [`jobVisitResponseType.ts`](../../src/response-types/jobVisitResponseType.ts) (API 56).

Send a JSON body. To approve all the time worked, send `{}`. To approve less, send the minutes and why:

```json
{
  "totalMinutesApproved": 510,
  "reason": "A break of 1 hour 30 minutes was not paused"
}
```

| Field                  | Type     | Notes                                                                                                      |
| ---------------------- | -------- | ---------------------------------------------------------------------------------------------------------- |
| `totalMinutesApproved` | `number` | Optional. Whole minutes, `0` up to `totalMinutesWorked`. Default: `totalMinutesWorked`                     |
| `reason`               | `string` | Required when the approved time is less than the time worked, at most 2000 characters. Not saved otherwise |

Success is `200 Time sheet approved successfully` with `data.jobVisit`. The person's entry then has `timeSheetApproved: true`, `totalMinutesApproved`, and `approvalReason` (`null` when all the time was approved).

- **It is final.** An approval cannot be changed or withdrawn.
- **It is the last step of a visit.** The visit must be completed and its branded PDF saved. After the first approval no time of the visit can be corrected. The other people's time sheets can still be approved, one call each.
- Who approved and when is in the visit history (section 26) and the audit log.

| Status | Message                                                                                                        | When                                        |
| ------ | -------------------------------------------------------------------------------------------------------------- | ------------------------------------------- |
| `400`  | `Validation failed`, see `data.errors`                                                                         | A wrong id or body, or no JSON body         |
| `400`  | `A time sheet can only be approved on a completed visit`                                                       | The visit is not completed                  |
| `400`  | `The branded PDF of this visit is not saved yet. The gang leader must save it before a time sheet is approved` | No branded PDF is saved                     |
| `400`  | `<full name> has no time sheet on this visit`                                                                  | The person never had a timer on the visit   |
| `400`  | `The time sheet of <full name> is already approved`                                                            | Approved before                             |
| `400`  | `The approved time cannot be more than the time worked (<n> minutes)`                                          | More than the time worked                   |
| `400`  | `A reason is required to approve less than the time worked`                                                    | Less than the time worked, without `reason` |
| `404`  | `The selected job visit was not found. Refresh the visit list and select it again`                             | No visit has this id                        |
| `404`  | `The selected user was not found. Refresh the user list and select it again`                                   | No user has this id                         |
| `409`  | `The job visit was changed by another request. Please try again`                                               | Changed at the same moment                  |

## 30. Request Scaffolding

`POST /api/v1/job-visits/:id/scaffolding-request`, no request body, only for the roofing operative who leads the visit's gang today. Types are in [`jobVisitResponseType.ts`](../../src/response-types/jobVisitResponseType.ts) (API 57).

The visit must be `planned` or `ongoing`. The timers do not need to be started, and the arrival, safety questions and photos are not needed. A blocked visit can also send the request.

Success is `200 Scaffolding requested successfully` with `data.jobVisit`, where `scaffoldingRequired` is `true`.

- **Nothing else changes.** The timers are not paused, stopped or started, and the `status` stays the same.
- **Once only.** A second request is refused, and no API sets `scaffoldingRequired` back to `false`.
- **The visit is not locked.** The leader can carry on and complete it (section 21).

| Status | Message                                                                            | When                                                         |
| ------ | ---------------------------------------------------------------------------------- | ------------------------------------------------------------ |
| `400`  | `Validation failed`, see `data.errors`                                             | A wrong id                                                   |
| `400`  | `Scaffolding can only be requested on a planned or ongoing visit`                  | The visit is not planned or ongoing                          |
| `400`  | `Scaffolding is already requested for this visit`                                  | Requested before                                             |
| `403`  | `Only the leader of this gang can request scaffolding for its visits`              | The signed-in operative does not lead the visit's gang today |
| `404`  | `The selected job visit was not found. Refresh the visit list and select it again` | No visit has this id                                         |
| `404`  | `The selected gang was not found. Refresh the gang list and select it again`       | The visit's gang no longer exists                            |
| `409`  | `The job visit was changed by another request. Please try again`                   | Changed at the same moment                                   |

## 31. Variations

A variation is extra work found on site that is not part of the original job. Only the roofing operative who leads the visit's gang today can use the endpoints of 31.1 to 31.4, on a `planned` or `ongoing` visit. The timers, the arrival and the safety questions are not needed. Types are in [`jobVisitResponseType.ts`](../../src/response-types/jobVisitResponseType.ts) (APIs 58 to 70).

A visit can have up to 10 variations, whatever their status. Submitting one adds it to `variations` and changes nothing else: no timer is paused and the visit can be worked and completed as before.

### 31.1 Get image upload URLs

`POST /api/v1/job-visits/:id/variations/image-upload-urls`

```json
{ "images": [{ "contentType": "image/jpeg" }] }
```

From 1 to 10 images, `image/jpeg` or `image/png`. Success is `200 Image upload URLs created successfully` with `data.imageUploadUrls`, one `{ key, uploadUrl }` entry per image in the order sent, like the leader note images (section 15.1). Upload each file with `PUT` to its `uploadUrl`, then send the keys.

### 31.2 Submit a variation

`POST /api/v1/job-visits/:id/variations`

```json
{
  "title": "Rotten battens at the valley",
  "description": "About 4 m2 beyond the agreed area needs new battens.",
  "images": ["job-visits/<visitId>/variation/<uuid>.jpg"]
}
```

`title` and `description` are required. `images` is optional, up to 10 keys from 31.1.

Success is `201 Job visit variation submitted successfully` with `data.jobVisit`, where the new variation is the last of `variations`, with `status` `draft`.

An image belongs to one variation, so upload new images for each one.

A visit that already has 10 variations refuses another. Deleting a draft frees its place.

### 31.3 Change a variation

`PATCH /api/v1/job-visits/:id/variations/:variationId`, where `:variationId` is the `_id` in `variations`. Only a `draft` variation can be changed.

```json
{
  "title": "Rotten battens at the valley",
  "images": [
    "<signed URL to keep>",
    "job-visits/<visitId>/variation/<uuid>.jpg"
  ]
}
```

A variation that has a `pdf` cannot be changed, only deleted (section 31.4).

Send at least one of `title`, `description` and `images`. Only the sent fields change. `images` is the complete list the variation will have afterwards, up to 10: the signed URLs (or keys) of the images to keep and the keys of new uploads from 31.1. `[]` removes every image. Success is `200 Job visit variation changed successfully` with `data.jobVisit`.

### 31.4 Delete a variation

`DELETE /api/v1/job-visits/:id/variations/:variationId`, with no body. Only a `draft` variation can be deleted. Success is `200 Job visit variation deleted successfully` with `data.jobVisit`. The visit history keeps what was deleted, with its images.

### 31.5 Reject a variation

Only for a roofing planner, when the client rejects the variation. The variation must be `draft` or `submittedInConnect`, and the visit can have any status. It takes two requests, with the uploads between them.

First get upload URLs for the proof images:

`POST /api/v1/job-visits/:id/variations/:variationId/rejection-proofs/image-upload-urls`

```json
{ "images": [{ "contentType": "image/jpeg" }] }
```

From 1 to 10 images, `image/jpeg` or `image/png`. Success is `200 Image upload URLs created successfully` with `data.imageUploadUrls`, one `{ key, uploadUrl }` entry per image. Upload each file with `PUT` to its `uploadUrl`. Then reject:

`POST /api/v1/job-visits/:id/variations/:variationId/reject`

```json
{
  "reason": "The battens are part of the original work",
  "proofs": [
    "job-visits/<visitId>/variation-rejections/<variationId>/<uuid>.jpg"
  ]
}
```

`reason` is required, at most 2000 characters. `proofs` is required: from 1 to 10 keys of this variation, each once. Success is `200 Job visit variation rejected successfully` with `data.jobVisit`, where the variation has `status` `rejected`, its `rejectionReason` and its `rejectionProofs`. A rejection is final: the variation cannot be changed or deleted. The leader can submit a new one.

### 31.6 List the variations

`GET /api/v1/job-visits/:id/variations`, for a roofing planner or operative, on a visit with any status. It returns the variations of one visit, newest first, in `data.variations`, each with the shape of section 3 (`images` are signed URLs). A visit without variations returns `[]`.

| Parameter | Value     | Default |
| --------- | --------- | ------- |
| `page`    | 1 or more | `1`     |
| `limit`   | 1 to 100  | `10`    |

`data.pagination` is `{ page, limit, totalDocuments, totalPages, hasNextPage, hasPrevPage }`. An unknown parameter returns `400 Validation failed`.

### 31.7 Variation PDF

Only for a roofing planner. The frontend generates the PDF of one variation, uploads it and saves its key. The variation must be `draft` and have a price (31.10), and the visit can have any status.

First get an upload URL, with no body:

`POST /api/v1/job-visits/:id/variations/:variationId/pdf/upload-url`

Success is `200 Variation PDF upload URL created successfully` with `data.pdfUploadUrl`, `{ key, uploadUrl, expiresInSeconds }`. Upload the file with `PUT` to `uploadUrl` with the header `Content-Type: application/pdf`, then save the key:

`POST /api/v1/job-visits/:id/variations/:variationId/pdf`

```json
{ "key": "job-visits/<visitId>/variation-pdfs/<variationId>/<uuid>.pdf" }
```

Success is `200 Variation PDF saved successfully` with `data.jobVisit`, where the variation has its `pdf`, a signed URL.

- While a variation has a `pdf`, its title, description and images cannot be changed (31.3). It can still be deleted (31.4, draft only) and rejected (31.5).
- Until the variation is submitted in Connect (31.8), saving another key replaces the PDF. The earlier file stays in the visit history.

### 31.8 Submit a variation in Connect

Only for a roofing planner. Connect is not integrated: the planner sends the variation there by hand, then records it here. The variation must be `draft` and have a `pdf` (31.7), and the visit can have any status.

`POST /api/v1/job-visits/:id/variations/:variationId/submit-in-connect`, with no body.

Success is `200 Variation submitted in Connect successfully` with `data.jobVisit`, where the variation has `status` `submittedInConnect`.

Afterwards the leader can neither change (31.3) nor delete (31.4) it, and its PDF cannot be replaced (31.7). It can still be rejected (31.5). There is no way back to `draft`.

### 31.9 Approve a variation

Only for a roofing planner, when the client approves the variation. It must be `submittedInConnect` (31.8) and have a price (31.10), and the visit can have any status. It takes two requests, with the uploads between them.

First get upload URLs for the proof images (a Connect screenshot, the client's email or purchase order):

`POST /api/v1/job-visits/:id/variations/:variationId/approval-proofs/image-upload-urls`

```json
{ "images": [{ "contentType": "image/jpeg" }] }
```

From 1 to 10 images, `image/jpeg` or `image/png`. Success is `200 Image upload URLs created successfully` with `data.imageUploadUrls`, one `{ key, uploadUrl }` entry per image. Upload each file with `PUT` to its `uploadUrl`. Then approve:

`POST /api/v1/job-visits/:id/variations/:variationId/approve`

```json
{
  "approvedProofs": [
    "job-visits/<visitId>/variation-approvals/<variationId>/<uuid>.jpg"
  ]
}
```

`approvedProofs` is required: from 1 to 10 keys of this variation, each once. The price is not sent here: a variation without one cannot be approved, so save it first (31.10). Success is `200 Job visit variation approved successfully` with `data.jobVisit`, where the variation has `status` `approved`, and its `approvedProofs` (signed URLs), with the `totalPriceInPence` saved before. An approval is final.

**A roofing operative never gets `totalPriceInPence`.** A planner gets it from the visit details, the variation list (31.6), this response, the price response (31.10) and the new visit response (31.11). It is not in the visit list, nor in the responses of the other actions.

### 31.10 Set the price of a variation

Only for a roofing planner. The variation must be `draft` or `submittedInConnect`, and the visit can have any status.

`PATCH /api/v1/job-visits/:id/variations/:variationId/price`

```json
{ "totalPriceInPence": 124000 }
```

`totalPriceInPence` is required: the price of the whole variation in **whole pence** (124000 is £1,240.00), above 0. Success is `200 Job visit variation price saved successfully` with `data.jobVisit`, where the variation has its `totalPriceInPence`. Its `status` does not change.

- Sending it again replaces the price, until the variation is approved or rejected.
- Set the price before the PDF: it cannot be uploaded or saved without one (31.7). Approval needs the price too.
- The visit history has no prices, so a price change is not listed there. The audit log records it.

### 31.11 Say whether approved work needs a new visit

Only for a roofing planner, on an `approved` variation.

`PATCH /api/v1/job-visits/:id/variations/:variationId/requires-new-visit`

```json
{ "requiresNewVisit": false }
```

`requiresNewVisit` is required: `true` when the extra work needs a new visit, `false` when it is done in the visit it was found on. `false` is allowed only while that visit is `planned` or `ongoing`. Success is `200 Job visit variation updated successfully` with `data.jobVisit`, where the variation has `requiresNewVisit`, and the prices are included.

- `false` adds the variation to the visit's `variationCosts` with its price (section 3). `true` removes it from there.
- Sending it again replaces the value. The price is never added twice.
- No visit is created.

### 31.12 List the variations of every visit

Only for a roofing planner. Use it to find the variation for a variation visit (section 3).

`GET /api/v1/job-visit-variations`

| Query         | Notes                                                                    |
| ------------- | ------------------------------------------------------------------------ |
| `search`      | Optional. Matches part of the title or description                       |
| `jobId`       | Optional. Only the variations of this job                                |
| `variationId` | Optional. Only this variation                                            |
| `status`      | Optional, one of `draft`, `submittedInConnect`, `approved` or `rejected` |
| `page`        | Optional, default 1                                                      |
| `limit`       | Optional, default 10, at most 100                                        |

Filters can be combined. Success is `200 Job visit variations retrieved successfully` with `data.variations`, newest first, and `data.pagination`. Each variation has the fields it has on a visit (section 3), with `totalPriceInPence` and signed file URLs, plus:

- `jobDetails`: `{ _id, code, title }`
- `visitDetails`: `{ _id, code, title, visitDate }`, the visit it was found on

Either is `null` if that record no longer exists. A variation saved before variations kept their job has no `jobDetails` and is not found by `jobId`. No match is an empty list, not an error.

Errors: `400 Validation failed`, with `data.errors`, for an unknown query parameter or `status` value, `Invalid job ID format`, `Invalid variation ID format` or a wrong `page` or `limit`.

### 31.13 Errors

| Status | Message                                                                                                                                                              | When                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| ------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `400`  | `Validation failed`, with `data.errors`                                                                                                                              | A wrong id, `Images are required`, `Send at least one image`, `A maximum of 10 images can be requested at once`, `Content type must be image/jpeg or image/png`, `Title is required`, `Description is required`, `An image cannot be empty`, `A maximum of 10 images can be sent`, `Title cannot be empty`, `Description cannot be empty`, `At least one field must be provided for update`, `Invalid variation ID format`, `Reason is required`, `Reason cannot be longer than 2000 characters`, `At least one rejection proof is required`, `Total price is required`, `Total price must be a whole number of pence`, `Total price must be greater than 0`, `Total price is too large`, `At least one approval proof is required`, or an unknown field, `Requires new visit must be true or false` |
| `400`  | `Variation images can only be uploaded for a planned or ongoing visit`                                                                                               | 31.1: the visit is completed, cancelled or postponed                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `400`  | `A variation can only be submitted on a planned or ongoing visit`                                                                                                    | 31.2: the visit is completed, cancelled or postponed                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `400`  | `This visit already has 10 variations, which is the most a visit can have`                                                                                           | 31.2: the visit has 10 variations                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `400`  | `An image is already on another variation of this visit. Upload a new image for this variation`                                                                      | 31.2: an image key is already on another variation                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `400`  | `The images must be the ones uploaded for this visit's variation. Request upload URLs, upload the images and send their keys`                                        | 31.2: an image is not a key given for this visit, or is sent twice                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `403`  | `Only the leader of this gang can upload variation images for its visits`                                                                                            | 31.1: not the leader of the visit's gang                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `403`  | `Only the leader of this gang can submit variations for its visits`                                                                                                  | 31.2: not the leader of the visit's gang                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `403`  | `Only the leader of this gang can change variations of its visits`                                                                                                   | 31.3: not the leader of the visit's gang                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `403`  | `Only the leader of this gang can delete variations of its visits`                                                                                                   | 31.4: not the leader of the visit's gang                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `400`  | `Variations can only be changed on a planned or ongoing visit`                                                                                                       | 31.3: the visit is completed, cancelled or postponed                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `400`  | `Variations can only be deleted from a planned or ongoing visit`                                                                                                     | 31.4: the visit is completed, cancelled or postponed                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `400`  | `A PDF is already created for this variation, so it cannot be changed. Delete it and submit a new one`                                                               | 31.3: the variation has a `pdf`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `400`  | `Add the price of this variation before creating its PDF`                                                                                                            | 31.7: the variation has no price (31.10)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `400`  | `The key must be one of this variation's PDF. Upload the PDF and send its key`                                                                                       | 31.7: the key was not given for this variation's PDF                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `400`  | `This variation is already submitted in Connect`                                                                                                                     | 31.7 and 31.8: the variation is `submittedInConnect`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `400`  | `Create the PDF of this variation before submitting it in Connect`                                                                                                   | 31.8: the variation has no `pdf`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `400`  | `Add the price of this variation before approving it`                                                                                                                | 31.9: the variation has no price (31.10)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `400`  | `Submit this variation in Connect before approving it`                                                                                                               | 31.9: the variation is still a `draft`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `400`  | `Approve this variation before saying whether it needs a new visit`                                                                                                  | 31.11: the variation is not `approved`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `400`  | `This variation has no price, so it cannot be planned`                                                                                                               | 31.11: an approved variation saved without a price                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `400`  | `The extra work cannot be done in this visit because it is not planned or ongoing. It needs a new visit`                                                             | 31.11: `false` on a completed, cancelled or postponed visit                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `400`  | `A new visit was already created for this variation, so it cannot be done in this visit. Cancel that visit first`                                                    | 31.11: `false` for a variation that has its own visit                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `400`  | `The images must be the ones uploaded as approval proof for this variation. Request upload URLs, upload the images and send their keys`                              | 31.9: a proof is not a key given for this variation, or is sent twice                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `400`  | `Only a draft variation can be changed`                                                                                                                              | 31.3: it is submitted in Connect, approved or rejected                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `400`  | `Only a draft variation can be deleted`                                                                                                                              | 31.4: it is submitted in Connect, approved or rejected                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `400`  | `This variation is already approved or rejected`                                                                                                                     | 31.5 and 31.7 to 31.10: the variation is approved or rejected                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `400`  | `The images must be the ones uploaded as rejection proof for this variation. Request upload URLs, upload the images and send their keys`                             | 31.5: a proof is not a key given for this variation, or is sent twice                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `400`  | `The images must be the ones already on this variation or the ones uploaded for this visit's variations. Request upload URLs, upload the images and send their keys` | 31.3: an image is neither on this variation nor a free key of this visit, or is sent twice                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `404`  | `The selected variation was not found on this visit. Refresh the visit and select it again`                                                                          | 31.3 to 31.5 and 31.7 to 31.11: no variation of this visit has this id                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `404`  | `The selected job visit was not found. Refresh the visit list and select it again`                                                                                   | No visit has this id                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `404`  | `The selected gang was not found. Refresh the gang list and select it again`                                                                                         | The visit's gang no longer exists                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `409`  | `The job visit was changed by another request. Please try again`                                                                                                     | 31.2 to 31.5 and 31.7 to 31.11: the visit or the variation was changed at the same moment                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |

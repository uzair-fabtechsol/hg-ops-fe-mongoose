// Types for the Job Visit API (/api/v1/job-visits), for the frontend only. This
// file has no imports and describes JSON values only, so copy it into the
// frontend project as it is. No backend code imports it. The guide is
// docs/api-integration-guides/jobVisitApiIntegrationGuide.md.

// ============================================================================
// Shared shapes
// ============================================================================

export type ApiStatus = "success" | "fail" | "error";

export type SuccessApiResponse<TData, TMessage extends string> = {
  status: "success";
  message: TMessage;
  data: TData;
};

// Any endpoint can return this instead of its success shape. status is "fail"
// for a 4xx and "error" for a 5xx. data is null, except for a validation error
export type ApiErrorResponse = {
  status: "fail" | "error";
  message: string;
  data: ValidationErrorData | null;
};

// data of a 400 "Validation failed". field is the name of the invalid value
// (e.g. "visitDate"), or "" for an error about the whole body or query (e.g. an
// unknown field)
export interface ValidationErrorData {
  errors: { field: string; message: string }[];
}

// Pagination details returned next to a paginated list
export interface Pagination {
  page: number;
  limit: number;
  totalDocuments: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

// planned: created, or planned again, by the planner. ongoing: its timers were
// started. completed: set by the gang leader (API 44). cancelled and postponed:
// set by the planner (API 45)
export type JobVisitType = "roofing" | "scaffolding";

export type JobVisitStatus =
  "planned" | "ongoing" | "completed" | "cancelled" | "postponed";

export interface JobVisitPlannerBlock {
  status: "blocked" | "unblocked";
  // Why it is blocked, null while unblocked
  reason: string | null;
}

export type JobVisitOutcomeType =
  | "completed"
  | "temporaryFix"
  | "variationRequired"
  | "scaffoldingRequired"
  | "noAccess"
  | "unsafe"
  | "other"
  | "cancelled"
  | "postponed";

// Extra work found on site that needs the client's approval
export interface JobVisitVariation {
  _id: string;
  status: "draft" | "submittedInConnect" | "approved" | "rejected";
  title: string;
  description: string;
  images: string[];
  // Why the client rejected it (API 64). null unless status is "rejected"
  rejectionReason: string | null;
  // The proof of the rejection, as signed URLs. Empty unless rejected
  rejectionProofs: string[];
  // The PDF of the variation, as a signed URL. null until the planner saves one
  // (API 66). While it is set, the variation cannot be edited, only deleted
  pdf: string | null;
  // Signed image URLs, empty until approved
  approvedProofs: string[];
  // Set by the planner on an approved variation (API 71): true when the extra
  // work needs a new visit, false when it is done in this one. null, or absent on
  // an older variation, until decided
  requiresNewVisit?: boolean | null;
  // Whole pence. Sent to a planner only (never to an operative, and not in the
  // visit list): by APIs 3, 63, 69, 70 and 71. Absent or null until the planner sets
  // it (API 70). A rejected variation can have one too
  totalPriceInPence?: number | null;
  createdAt: string;
  updatedAt: string;
}

// A variation in the list across visits (API 72), with its job and visit
export interface JobVisitVariationListItem extends JobVisitVariation {
  jobDetails: { _id: string; code: string; title: string } | null;
  visitDetails: {
    _id: string;
    code: string;
    title: string;
    visitDate: string;
  } | null;
}

// API 72: GET /api/v1/job-visit-variations (a roofingPlanner only)
export interface ListAllJobVisitVariationsResponseData {
  variations: JobVisitVariationListItem[];
  pagination: Pagination;
}

export type ListAllJobVisitVariationsResponse =
  | SuccessApiResponse<
      ListAllJobVisitVariationsResponseData,
      "Job visit variations retrieved successfully"
    >
  | ApiErrorResponse;

// How a visit ended, or why it was cancelled or postponed
export interface JobVisitOutcome {
  type: JobVisitOutcomeType;
  description: string | null;
  // The id of the leader or planner who recorded it
  recordedByUserId: string;
  // ISO 8601 date-time string
  recordedAt: string;
}

// The job of a visit. jobId is not sent: the job id is jobDetails._id
export interface JobVisitJob {
  _id: string;
  // "JOB-" and 6 characters
  code: string;
  title: string;
  jobType: "roofing" | "scaffolding";
  source: "connect" | "private";
  // null for a private job
  connectReference: string | null;
  address: string;
  status: "new" | "allocated" | "inProgress" | "completed";
}

// The gang of a visit. gangId is not sent: the gang id is gangDetails._id
export interface JobVisitGang {
  _id: string;
  gangCode: string;
  type: "roofing" | "scaffolding";
  status: "active" | "inactive";
}

// One person of the gang snapshot. userId and coverUserId are not sent: the
// ids are userDetails._id and coverUserDetails._id
export interface JobVisitGangAssignment {
  coverStatus: "present" | "covered" | "uncovered";
  // null when present
  coverReason: string | null;
  // The regular leader or member
  userDetails: JobVisitUser | null;
  // The person covering, null when present or uncovered
  coverUserDetails: JobVisitUser | null;
  // ISO 8601 date-time strings, null when present
  coverStartDate: string | null;
  // null means until further notice
  coverEndDate: string | null;
}

// An exact copy of the gang when the visit was created: who led it, who was
// in it and who covered. Later changes to the gang never change it
export interface JobVisitGangSnapshot {
  gangCode: string;
  type: "roofing" | "scaffolding";
  status: "active" | "inactive";
  gangLeader: JobVisitGangAssignment;
  gangMembers: JobVisitGangAssignment[];
  totalMembers: number;
  isUnderstaffed: boolean;
}

// One SOR line of a visit: a copy of the contract line, with the quantity done.
// Not part of a visit response: read it with API 40
export interface JobVisitSorLine {
  // The id of the SOR line it was copied from
  sorLineId: string;
  // The _id of the line inside the contract's sorLines, null on an extra line
  contractSorLineId: string | null;
  // true for a line that is not on the contract, added to this visit only
  isExtra: boolean;
  code: string;
  description: string;
  unit: "M" | "M2" | "M3" | "EACH" | "HOUR" | "WEEK" | "PAIR" | "ITEM";
  // The agreed rate, in whole pence. Sent to planners only: a roofing operative
  // never gets it
  rateInPence?: number;
  // 0 until the gang leader records it, in the unit above
  quantity: number;
}

// A person named on a visit's time sheet. The id of the user is userDetails._id
// or byUserDetails._id: userId and byUserId are not sent. No secrets or pay
export interface JobVisitMaterialUsed {
  materialId: string;
  // Copied from the material when it was recorded
  title: string;
  unit: "each" | "metre" | "kg" | "roll" | "pack" | "box";
  // The price of one unit in whole pence. Sent to a roofing planner by the
  // single visit API only; operatives never get it
  priceInPence?: number | null;
  amountUsed: number;
  vanId: string;
  recordedByUserId: string;
  recordedByUserDetails: JobVisitUser | null;
  // ISO 8601 date-time string
  recordedAt: string;
}

export interface JobVisitUser {
  _id: string;
  fullName: string;
  // null for a user without an employee ID
  employeeId: string | null;
  role: string;
}

export type JobVisitTimerEventType = "start" | "pause" | "resume" | "end";

// One event on a person's visit timer. Events are only added, never changed
export interface JobVisitTimerEvent {
  type: JobVisitTimerEventType;
  // ISO 8601 date-time string: when it happened, as the tablet recorded it
  occurredAt: string;
  // ISO 8601 date-time string: when the server received it
  recordedAt: string;
  // The user who recorded the event, usually the gang leader. byUserId is not
  // sent. null if the user no longer exists
  byUserDetails: JobVisitUser | null;
  // Why it happened. Always given for a pause. "Left early" on an end event
  // of a member who left (API 27), null on the other events
  reason: string | null;
}

// One change the planner made to the times of a person (API 52). The two
// fields of a time that was not changed are null
export interface JobVisitTimeCorrection {
  previousStartedAt: string | null;
  startedAt: string | null;
  previousEndedAt: string | null;
  endedAt: string | null;
  reason: string;
  // The planner. byUserId is not sent. null if the user no longer exists
  byUserDetails: JobVisitUser | null;
  correctedAt: string;
}

// The time of one person on the visit. Empty on a new visit: the leader starts
// the timers later
export interface JobVisitTimeSheet {
  // The person who worked the visit. userId is not sent. null if the user no
  // longer exists
  userDetails: JobVisitUser | null;
  // ISO 8601 date-time strings, null until the timer starts or ends
  startedAt: string | null;
  endedAt: string | null;
  // Time worked in whole minutes, pauses left out. Saved by the server when the
  // timer stops and after a planner's correction. null while it is running or paused
  totalMinutesWorked: number | null;
  // true once the planner approved this time sheet. It cannot be undone (API 56)
  timeSheetApproved: boolean;
  // The approved time in whole minutes, never more than totalMinutesWorked.
  // null until approved
  totalMinutesApproved: number | null;
  // Why less than the time worked was approved, null otherwise
  approvalReason: string | null;
  // What the time worked cost at the person's hourly rate on the visit date, in
  // whole pence. Set when the visit is completed. null before that, and when the
  // person had no rate. Sent to a roofingPlanner only, by APIs 3, 69, 70 and 71
  labourCostInPence?: number | null;
  events: JobVisitTimerEvent[];
  // Oldest first, empty until the planner changes a time
  corrections: JobVisitTimeCorrection[];
}

// An exact copy of one method statement step, taken when the visit is created.
// Later edits of the step never change it
export interface JobVisitMethodStatement {
  // The roofing or scaffolding step it was copied from
  methodStatementId: string;
  // "erection", "alteration" or "dismantling" for scaffolding, null for roofing
  activityType: string | null;
  stepOrder: number;
  title: string;
  description: string | null;
  // true for a step the gang leader added to this visit only (APIs 18 to 20), false for a copy
  isCustom: boolean;
}

// An exact copy of one risk assessment check, taken when the visit is created.
// Later edits of the check never change it
export interface JobVisitRiskAssessment {
  // The roofing or scaffolding check it was copied from
  riskAssessmentId: string;
  // The scaffolding work types the check applies to: "erection", "alteration" or "dismantling". Empty for roofing
  activityTypes: string[];
  hazardTitle: string;
  questionText: string;
  helpText: string | null;
  // A "No" answer is a critical failure
  isCritical: boolean;
  isPhotoRequired: boolean;
  // true for a question the gang leader added to this visit only (APIs 15 to 17), false for a copy
  isCustom: boolean;
  // The gang leader's answer: null until answered
  answer: "yes" | "no" | null;
  // Photographs of the answer, each a complete presigned URL valid for 5 minutes
  // (use it in <img src>, do not store it, read the visit again when it expires).
  // Empty until answered
  photos: string[];
}

// A job visit. jobId and gangId are not sent: use jobDetails._id and
// gangDetails._id
export interface JobVisitResponseData {
  _id: string;
  // Unique, "VIS-" and 6 characters, made by the server. Never changes
  code: string;
  title: string;
  // ISO 8601 date-time string, as sent: a day is returned at 00:00:00.000Z
  visitDate: string;
  // The order of this visit among the gang's visits of the same UTC day, 1 or
  // more. Set by the server
  visitNumber: number;
  // Copied from the job's jobType when the visit is created
  jobVisitType: JobVisitType;
  // true when the visit day is outside the contract's dates (Connect jobs) or
  // after the job's due date. Only a tag: it never stops a visit
  isOutOfRange: boolean;
  notes: string | null;
  // null until the gang ends the visit
  outcome: JobVisitOutcome | null;
  status: JobVisitStatus;
  // true once every risk assessment question of the visit has an answer. false on a new visit
  ramsCompleted: boolean;
  // true once the gang leader requested scaffolding (API 57). It never goes back
  // to false
  scaffoldingRequired: boolean;
  // blocked after a critical safety question is answered no. While blocked,
  // timers cannot be started or resumed and no work can be recorded or
  // completed. The planner removes it (API 50)
  plannerBlock: JobVisitPlannerBlock;
  // Submitted by the gang leader (API 59), oldest first. Empty until then
  variations: JobVisitVariation[];
  // When the gang arrived at the field, set by API 47. null until then: no work
  // (RAMS, notes, photos, summary, SOR, material, completion) can be recorded.
  // After arrival, every riskAssessments answer must be given before notes,
  // photos, summary, SOR and material. After the answers, at least one before
  // photo must be added before after photos, notes, summary, SOR and material
  arrivedAtFieldAt: string | null;
  // Whether this visit does the work of an approved variation (set at creation,
  // API 1). variationId is null on a normal visit. Absent on an older visit,
  // which is a normal one
  variationDetails?: {
    isVariationVisit: boolean;
    variationId: string | null;
  };
  // The active steps of the visit's type when it was created, in step order
  methodStatements: JobVisitMethodStatement[];
  // The active checks of the visit's type when it was created, oldest first
  riskAssessments: JobVisitRiskAssessment[];
  // The notes of the gang leader, oldest first (APIs 21 and 22). Empty until one is added
  leaderNotes: JobVisitLeaderNote[];
  // The material used, saved through POST /api/v1/van-stocks/use and locked
  // once the visit is completed. Not sent by the visit list
  materialsUsed?: JobVisitMaterialUsed[];
  // What that material cost, in whole pence. Sent to a roofingPlanner only, by
  // APIs 3, 69, 70 and 71
  totalMaterialCostInPence?: number;
  // What the SOR lines are worth to charge the client (rate x quantity), in
  // whole pence. 0 when no quantity is recorded or the visit has no SOR lines.
  // Sent to a roofingPlanner only, by APIs 3, 69, 70 and 71
  totalSorValueInPence?: number;
  // The labourCostInPence of every time sheet added up, in whole pence. 0 until
  // the visit is completed. Sent to a roofingPlanner only, by APIs 3, 69, 70 and 71
  totalLabourCostInPence?: number;
  // Photographs taken before the work, each a complete presigned URL valid for 5
  // minutes (use it in <img src>, do not store it, read the visit again when it
  // expires). Empty until the gang leader adds one
  beforePhotos: string[];
  // Photographs taken after the work, each a complete presigned URL valid for 5
  // minutes (use it in <img src>, do not store it, read the visit again when it
  // expires). Empty until the gang leader adds one
  afterPhotos: string[];
  // One entry per approved variation done in this visit (API 71), priceInPence
  // being what the client is charged for it. Empty when there is none, absent on
  // an older visit. Sent to a roofingPlanner only, by APIs 3, 69, 70 and 71
  variationCosts?: { variationId: string; priceInPence: number }[];
  // The summary the gang leader wrote (APIs 36 to 39). null until written
  summary: string | null;
  // The branded PDF of the completed visit, saved through API 48: a complete
  // presigned URL valid for 5 minutes (do not store it, read the visit again
  // when it expires). null until saved
  brandedPdf: string | null;
  // true once the branded PDF is saved
  isPdfGenerated: boolean;
  visitTimeSheet: JobVisitTimeSheet[];
  // null if the job or gang no longer exists
  jobDetails: JobVisitJob | null;
  gangDetails: JobVisitGang | null;
  // The gang as it was when the visit was created. null on a visit created
  // before this field existed
  gangSnapshot: JobVisitGangSnapshot | null;
  // ISO 8601 date-time strings
  createdAt: string;
  updatedAt: string;
}

// ============================================================================
// API 1: POST /api/v1/job-visits (Create a visit)
// ============================================================================

export interface CreateJobVisitRequestBody {
  // A job that is allocated to a gang. The visit is for that gang
  jobId: string;
  title: string;
  // YYYY-MM-DD (taken as 00:00 UTC) or YYYY-MM-DDTHH:mm:ssZ (an offset such as
  // +01:00 is also accepted)
  visitDate: string;
  // Optional, not empty
  notes?: string;
}

export interface CreateJobVisitResponseData {
  jobVisit: JobVisitResponseData;
}

export type CreateJobVisitResponse =
  | SuccessApiResponse<
      CreateJobVisitResponseData,
      "Job visit created successfully"
    >
  | ApiErrorResponse;

// ============================================================================
// API 2: GET /api/v1/job-visits (List visits)
// ============================================================================

// Every parameter is optional
export interface ListJobVisitsQuery {
  // Case-insensitive, matches part of code or title
  search?: string;
  jobId?: string;
  gangId?: string;
  jobVisitType?: JobVisitType;
  status?: JobVisitStatus;
  // Whether the leader requested scaffolding (API 57)
  scaffoldingRequired?: boolean;
  // Whether the visit has at least one variation (API 59)
  variationRequired?: boolean;
  // "blocked": waiting for the planner after a critical safety question was
  // answered no
  plannerBlockStatus?: JobVisitPlannerBlock["status"];
  // How the visit ended, or why it was cancelled or postponed
  outcomeType?: JobVisitOutcomeType;
  // Completed visits only. "pending": a person's time is not approved yet.
  // "approved": everyone's time is approved
  timeSheetStatus?: "pending" | "approved";
  // YYYY-MM-DD, whole days: visits from the start of visitDateFrom to the end
  // of visitDateTo. visitDateTo cannot be before visitDateFrom
  visitDateFrom?: string;
  visitDateTo?: string;
  // 1 or more, default 1
  page?: number;
  // 1 to 100, default 10
  limit?: number;
  // Default "createdAt"
  sortBy?: "createdAt" | "visitDate" | "visitNumber" | "status";
  // Default "desc"
  sortOrder?: "asc" | "desc";
}

export interface ListJobVisitsResponseData {
  jobVisits: JobVisitResponseData[];
  pagination: Pagination;
}

export type ListJobVisitsResponse =
  | SuccessApiResponse<
      ListJobVisitsResponseData,
      "Job visits retrieved successfully"
    >
  | ApiErrorResponse;

// ============================================================================
// API 3: GET /api/v1/job-visits/:id (Get one visit)
// ============================================================================

export interface GetJobVisitResponseData {
  jobVisit: JobVisitResponseData;
}

export type GetJobVisitResponse =
  | SuccessApiResponse<
      GetJobVisitResponseData,
      "Job visit retrieved successfully"
    >
  | ApiErrorResponse;

// ============================================================================
// API 4: PATCH /api/v1/job-visits/:id (Change a planned visit)
// ============================================================================

// Send at least one field. Only the sent fields change
export interface UpdateJobVisitRequestBody {
  title?: string;
  // YYYY-MM-DD or YYYY-MM-DDTHH:mm:ssZ. On another day the visit gets the next
  // number of that day
  visitDate?: string;
  // null clears the notes
  notes?: string | null;
}

export interface UpdateJobVisitResponseData {
  jobVisit: JobVisitResponseData;
}

export type UpdateJobVisitResponse =
  | SuccessApiResponse<
      UpdateJobVisitResponseData,
      "Job visit updated successfully"
    >
  | ApiErrorResponse;

// ============================================================================
// API 5: DELETE /api/v1/job-visits/:id (Delete a planned visit)
// ============================================================================

export type DeleteJobVisitResponse =
  SuccessApiResponse<null, "Job visit deleted successfully"> | ApiErrorResponse;

// ============================================================================
// API 6: POST /api/v1/job-visits/:id/timers/start (Start everyone's timer)
// ============================================================================

// No request body. Only the roofing operative who leads the visit's gang can
// call it, and only on the visit date (the UTC day of visitDate): any other day
// is a 400, and so is another visit of the gang that is ongoing or has an open
// timer. Starts the timer of everyone working with the gang today who has
// none yet, all with the same time. Each person gets an entry in visitTimeSheet
// with a start event
export interface JobVisitTimerResponseData {
  jobVisit: JobVisitResponseData;
}

export type StartAllJobVisitTimersResponse =
  | SuccessApiResponse<
      JobVisitTimerResponseData,
      "Job visit timers started successfully"
    >
  | ApiErrorResponse;

// ============================================================================
// API 7: POST /api/v1/job-visits/:id/timers/pause (Pause everyone's timer)
// ============================================================================

// Pauses every running timer, all with the same time and reason. A timer can
// pause as many times as needed. Answering a risk assessment question "no" also
// pauses every running timer, with reason "Risk assessment answered no"
export interface PauseJobVisitTimerRequestBody {
  // Why the timer is paused, not empty
  reason: string;
}

export type PauseAllJobVisitTimersResponse =
  | SuccessApiResponse<
      JobVisitTimerResponseData,
      "Job visit timers paused successfully"
    >
  | ApiErrorResponse;

// ============================================================================
// API 8: POST /api/v1/job-visits/:id/timers/resume (Resume everyone's timer)
// ============================================================================

// No request body. Resumes every paused timer, all with the same time
export type ResumeAllJobVisitTimersResponse =
  | SuccessApiResponse<
      JobVisitTimerResponseData,
      "Job visit timers resumed successfully"
    >
  | ApiErrorResponse;

// ============================================================================
// API 10: POST /api/v1/job-visits/:id/timers/:userId/pause (Pause one member's timer)
// ============================================================================

// The request body is PauseJobVisitTimerRequestBody (API 7)
export type PauseJobVisitTimerResponse =
  | SuccessApiResponse<
      JobVisitTimerResponseData,
      "Job visit timer paused successfully"
    >
  | ApiErrorResponse;

// ============================================================================
// API 11: POST /api/v1/job-visits/:id/timers/:userId/resume (Resume one member's timer)
// ============================================================================

// No request body. Only a paused timer can resume
export type ResumeJobVisitTimerResponse =
  | SuccessApiResponse<
      JobVisitTimerResponseData,
      "Job visit timer resumed successfully"
    >
  | ApiErrorResponse;

// PATCH /api/v1/job-visits/:id/risk-assessments/:riskAssessmentId. Only the
// leader of the visit's gang, on a planned or ongoing visit
export interface AnswerJobVisitRiskAssessmentRequestBody {
  answer: "yes" | "no";
  // Up to 5, each a key returned by the photo upload URLs API for this visit and question (not a URL), sent once. At least one when the question has isPhotoRequired, none when it does not. Default []
  photos?: string[];
}

// ============================================================================
// API 13: POST /api/v1/job-visits/:id/risk-assessments/:riskAssessmentId/photo-upload-urls (Get photo upload URLs)
// ============================================================================

// Only the leader of the visit's gang, on a planned or ongoing visit, for a question with isPhotoRequired
export interface CreateJobVisitRiskAssessmentPhotoUploadUrlsRequestBody {
  // From 1 to 5, one entry per photo
  photos: { contentType: "image/jpeg" | "image/png" }[];
}

// Send each file to its uploadUrl with PUT (the Content-Type header must be the
// contentType you asked for, and no cookie is sent), then keep the key of every
// photo that uploaded
export interface JobVisitRiskAssessmentPhotoUploadUrl {
  // The S3 key chosen by the server. The key is what is kept, not the URL
  key: string;
  // A presigned URL for the PUT, valid for expiresInSeconds
  uploadUrl: string;
  expiresInSeconds: number;
}

// The entries are in the order of the request
export interface CreateJobVisitRiskAssessmentPhotoUploadUrlsResponseData {
  photoUploadUrls: JobVisitRiskAssessmentPhotoUploadUrl[];
}

export type CreateJobVisitRiskAssessmentPhotoUploadUrlsResponse =
  | SuccessApiResponse<
      CreateJobVisitRiskAssessmentPhotoUploadUrlsResponseData,
      "Photo upload URLs created successfully"
    >
  | ApiErrorResponse;

// ============================================================================
// API 14: PATCH /api/v1/job-visits/:id/risk-assessments/:riskAssessmentId/answer (Update an answer)
// ============================================================================

// Only for a question that is already answered (the first answer is API 12).
// Only the leader of the visit's gang, on a planned or ongoing visit
export interface UpdateJobVisitRiskAssessmentAnswerRequestBody {
  answer: "yes" | "no";
  // The complete list the answer will have afterwards, up to 5. Each entry is
  // either the URL the visit returned for a photo to keep, exactly as received,
  // or the key of a new upload (API 13). Photos left out leave the answer (their files are kept for the history).
  // At least one when the question has isPhotoRequired, none when it does not. Default []
  photos?: string[];
}

// ============================================================================
// APIS 15 TO 20: questions and steps that belong to one visit only
// ============================================================================

// Only the leader of the visit's gang, on a planned or ongoing visit whose timer is
// started and not stopped. Each success returns data.jobVisit (the shape of the
// visit above). A new question has isCustom: true, answer null and no photos,
// and sets ramsCompleted to false. A new step is added after the last one

// API 15: POST /api/v1/job-visits/:id/custom-risk-assessments (201 Job visit risk assessment added successfully)
export interface CreateJobVisitCustomRiskAssessmentRequestBody {
  hazardTitle: string;
  questionText: string;
  helpText?: string;
  // Default false
  isCritical?: boolean;
  // Default false
  isPhotoRequired?: boolean;
}

// API 16: PATCH /api/v1/job-visits/:id/custom-risk-assessments/:riskAssessmentId (200 Job visit risk assessment changed successfully)
// Only a question added to this visit that is not answered yet. At least one field
export interface UpdateJobVisitCustomRiskAssessmentRequestBody {
  hazardTitle?: string;
  questionText?: string;
  // null clears it
  helpText?: string | null;
  isCritical?: boolean;
  isPhotoRequired?: boolean;
}

// API 17: DELETE /api/v1/job-visits/:id/custom-risk-assessments/:riskAssessmentId (200 Job visit risk assessment deleted successfully)
// Only a question added to this visit that is not answered yet. No body

// API 18: POST /api/v1/job-visits/:id/custom-method-statements (201 Job visit method statement added successfully)
export interface CreateJobVisitCustomMethodStatementRequestBody {
  title: string;
  description?: string;
}

// API 19: PATCH /api/v1/job-visits/:id/custom-method-statements/:methodStatementId (200 Job visit method statement changed successfully)
// Only a step added to this visit. At least one field
export interface UpdateJobVisitCustomMethodStatementRequestBody {
  title?: string;
  // null clears it
  description?: string | null;
}

// API 20: DELETE /api/v1/job-visits/:id/custom-method-statements/:methodStatementId (200 Job visit method statement deleted successfully)
// Only a step added to this visit. No body

// ============================================================================
// APIS 21 AND 22: leader notes of one visit
// ============================================================================

// A note the gang leader (or the person covering them) wrote on the visit.
// createdByUserId is not sent: use createdByUserDetails._id
export interface JobVisitLeaderNote {
  _id: string;
  title: string;
  description: string;
  // Each a complete presigned URL valid for 5 minutes (use it in <img src>, do
  // not store it, read the visit again when it expires). Empty for a note
  // without images
  images: string[];
  // null if the user no longer exists
  createdByUserDetails: JobVisitUser | null;
  // ISO 8601 date-time strings
  createdAt: string;
  updatedAt: string;
}

// API 21: POST /api/v1/job-visits/:id/leader-notes/image-upload-urls (200 Image upload URLs created successfully)
// Only the leader of the visit's gang, on a planned or ongoing visit whose timer is started and not stopped
export interface CreateJobVisitLeaderNoteImageUploadUrlsRequestBody {
  // From 1 to 5, one entry per image
  images: { contentType: "image/jpeg" | "image/png" }[];
}

// Send each file to its uploadUrl with PUT (the Content-Type header must be the
// contentType you asked for, and no cookie is sent), then keep the key of every
// image that uploaded
export interface JobVisitLeaderNoteImageUploadUrl {
  // The S3 key chosen by the server. The key is what is kept, not the URL
  key: string;
  // A presigned URL for the PUT, valid for expiresInSeconds
  uploadUrl: string;
  expiresInSeconds: number;
}

// The entries are in the order of the request
export interface CreateJobVisitLeaderNoteImageUploadUrlsResponseData {
  imageUploadUrls: JobVisitLeaderNoteImageUploadUrl[];
}

export type CreateJobVisitLeaderNoteImageUploadUrlsResponse =
  | SuccessApiResponse<
      CreateJobVisitLeaderNoteImageUploadUrlsResponseData,
      "Image upload URLs created successfully"
    >
  | ApiErrorResponse;

// API 22: POST /api/v1/job-visits/:id/leader-notes (201 Job visit leader note added successfully)
// Only the leader of the visit's gang, on a planned or ongoing visit whose timer is started and not stopped. Returns data.jobVisit
export interface CreateJobVisitLeaderNoteRequestBody {
  title: string;
  description: string;
  // Up to 5, each a key returned by API 21 for this visit (not a URL), sent
  // once and not on another note. Default []
  images?: string[];
}

// API 23: GET /api/v1/job-visits/:id/leader-notes (200 Job visit leader notes retrieved successfully)
// Roofing planners and roofing operatives. Query: search (title or description), page, limit,
// sortBy ("createdAt" | "title", default createdAt), sortOrder (default desc)
export interface GetJobVisitLeaderNotesResponseData {
  leaderNotes: JobVisitLeaderNote[];
  pagination: Pagination;
}

export type GetJobVisitLeaderNotesResponse =
  | SuccessApiResponse<
      GetJobVisitLeaderNotesResponseData,
      "Job visit leader notes retrieved successfully"
    >
  | ApiErrorResponse;

// API 24: GET /api/v1/job-visits/:id/leader-notes/:leaderNoteId (200 Job visit leader note retrieved successfully)
export interface GetJobVisitLeaderNoteResponseData {
  leaderNote: JobVisitLeaderNote;
}

export type GetJobVisitLeaderNoteResponse =
  | SuccessApiResponse<
      GetJobVisitLeaderNoteResponseData,
      "Job visit leader note retrieved successfully"
    >
  | ApiErrorResponse;

// API 25: DELETE /api/v1/job-visits/:id/leader-notes/:leaderNoteId (200 Job visit leader note deleted successfully)
// Only the leader of the visit's gang, on a planned or ongoing visit whose timer is started
// and not stopped. No body. The note and its images are kept only in the history.
// Returns data.jobVisit (the shape of the visit above)

// API 26: PATCH /api/v1/job-visits/:id/leader-notes/:leaderNoteId (200 Job visit leader note changed successfully)
// Only the leader of the visit's gang, on a planned or ongoing visit whose timer is started
// and not stopped. Returns data.jobVisit (the shape of the visit above). At least one field
export interface UpdateJobVisitLeaderNoteRequestBody {
  title?: string;
  description?: string;
  // The complete list the note will have afterwards, up to 5. Each entry is
  // either the URL the visit returned for an image to keep, exactly as
  // received, or the key of a new upload (API 21). Images left out are deleted
  // for good, and [] removes them all. Leave it out to keep the images as they are
  images?: string[];
}

// API 27: POST /api/v1/job-visits/:id/timers/:userId/left-early (200 Job visit timer stopped successfully)
// No request body. Only the leader of the visit's gang, on a planned or ongoing visit.
// Stops the timer of one member who left, running or paused: an end event with
// reason "Left early" is added and endedAt is set. The bulk start, pause
// and resume leave a stopped timer as it is. Refused with 400 for the person
// leading the gang today, who completes the visit instead
export type StopJobVisitTimerLeftEarlyResponse =
  | SuccessApiResponse<
      JobVisitTimerResponseData,
      "Job visit timer stopped successfully"
    >
  | ApiErrorResponse;

// ============================================================================
// APIS 28 AND 29: before photos of one visit
// ============================================================================

// Only the leader of the visit's gang, on a planned or ongoing visit whose timer is started
// and not stopped. A visit can have at most 20 before photos

// API 28: POST /api/v1/job-visits/:id/before-photos/photo-upload-urls (200 Photo upload URLs created successfully)
export interface CreateJobVisitBeforePhotoUploadUrlsRequestBody {
  // From 1 to 20, one entry per photo
  photos: { contentType: "image/jpeg" | "image/png" }[];
}

// Send each file to its uploadUrl with PUT (the Content-Type header must be the
// contentType you asked for, and no cookie is sent), then keep the key of every
// photo that uploaded. The entries are in the order of the request
export interface CreateJobVisitBeforePhotoUploadUrlsResponseData {
  photoUploadUrls: JobVisitRiskAssessmentPhotoUploadUrl[];
}

export type CreateJobVisitBeforePhotoUploadUrlsResponse =
  | SuccessApiResponse<
      CreateJobVisitBeforePhotoUploadUrlsResponseData,
      "Photo upload URLs created successfully"
    >
  | ApiErrorResponse;

// API 29: POST /api/v1/job-visits/:id/before-photos (201 Job visit before photos added successfully)
export interface CreateJobVisitBeforePhotosRequestBody {
  // From 1 to 20 keys returned by API 28 for this visit (not URLs), each once.
  // Added after the photos the visit already has
  photos: string[];
}

export type CreateJobVisitBeforePhotosResponse =
  | SuccessApiResponse<
      JobVisitTimerResponseData,
      "Job visit before photos added successfully"
    >
  | ApiErrorResponse;

// API 30: GET /api/v1/job-visits/:id/before-photos (200 Job visit before photos retrieved successfully)
// Any roofing operative. Query: page (default 1), limit (1 to 100, default 10)
export interface GetJobVisitBeforePhotosResponseData {
  // Presigned URLs valid for 5 minutes, oldest first (use in <img src>, do not
  // store, read again when they expire)
  beforePhotos: string[];
  pagination: Pagination;
}

export type GetJobVisitBeforePhotosResponse =
  | SuccessApiResponse<
      GetJobVisitBeforePhotosResponseData,
      "Job visit before photos retrieved successfully"
    >
  | ApiErrorResponse;

// API 31: DELETE /api/v1/job-visits/:id/before-photos (200 Job visit before photos deleted successfully)
// Only the leader of the visit's gang, on a planned or ongoing visit whose timer is started
// and not stopped. Returns data.jobVisit (the shape of the visit above)
export interface DeleteJobVisitBeforePhotosRequestBody {
  // From 1 to 20. Each is the URL exactly as the visit or API 30 returned it
  // (the key from API 28 also works). Nothing is deleted if one is not on the
  // visit. The files are kept for the history
  photos: string[];
}

export type DeleteJobVisitBeforePhotosResponse =
  | SuccessApiResponse<
      JobVisitTimerResponseData,
      "Job visit before photos deleted successfully"
    >
  | ApiErrorResponse;

// ============================================================================
// APIS 32 TO 35: after photos of one visit
// ============================================================================

// Only the leader of the visit's gang, on a planned or ongoing visit whose timer is started
// and not stopped. A visit can have at most 20 after photos

// API 32: POST /api/v1/job-visits/:id/after-photos/photo-upload-urls (200 Photo upload URLs created successfully)
export interface CreateJobVisitAfterPhotoUploadUrlsRequestBody {
  // From 1 to 20, one entry per photo
  photos: { contentType: "image/jpeg" | "image/png" }[];
}

// Send each file to its uploadUrl with PUT (the Content-Type header must be the
// contentType you asked for, and no cookie is sent), then keep the key of every
// photo that uploaded. The entries are in the order of the request
export interface CreateJobVisitAfterPhotoUploadUrlsResponseData {
  photoUploadUrls: JobVisitRiskAssessmentPhotoUploadUrl[];
}

export type CreateJobVisitAfterPhotoUploadUrlsResponse =
  | SuccessApiResponse<
      CreateJobVisitAfterPhotoUploadUrlsResponseData,
      "Photo upload URLs created successfully"
    >
  | ApiErrorResponse;

// API 33: POST /api/v1/job-visits/:id/after-photos (201 Job visit after photos added successfully)
export interface CreateJobVisitAfterPhotosRequestBody {
  // From 1 to 20 keys returned by API 32 for this visit (not URLs), each once.
  // Added after the photos the visit already has
  photos: string[];
}

export type CreateJobVisitAfterPhotosResponse =
  | SuccessApiResponse<
      JobVisitTimerResponseData,
      "Job visit after photos added successfully"
    >
  | ApiErrorResponse;

// API 34: GET /api/v1/job-visits/:id/after-photos (200 Job visit after photos retrieved successfully)
// Any roofing operative. Query: page (default 1), limit (1 to 100, default 10)
export interface GetJobVisitAfterPhotosResponseData {
  // Presigned URLs valid for 5 minutes, oldest first (use in <img src>, do not
  // store, read again when they expire)
  afterPhotos: string[];
  pagination: Pagination;
}

export type GetJobVisitAfterPhotosResponse =
  | SuccessApiResponse<
      GetJobVisitAfterPhotosResponseData,
      "Job visit after photos retrieved successfully"
    >
  | ApiErrorResponse;

// API 35: DELETE /api/v1/job-visits/:id/after-photos (200 Job visit after photos deleted successfully)
// Only the leader of the visit's gang, on a planned or ongoing visit whose timer is started
// and not stopped. Returns data.jobVisit (the shape of the visit above)
export interface DeleteJobVisitAfterPhotosRequestBody {
  // From 1 to 20. Each is the URL exactly as the visit or API 34 returned it
  // (the key from API 32 also works). Nothing is deleted if one is not on the
  // visit. The files are kept for the history
  photos: string[];
}

export type DeleteJobVisitAfterPhotosResponse =
  | SuccessApiResponse<
      JobVisitTimerResponseData,
      "Job visit after photos deleted successfully"
    >
  | ApiErrorResponse;

// API 36: POST /api/v1/job-visits/:id/summary (201 Job visit summary added successfully)
// Only the leader of the visit's gang, on a planned or ongoing visit whose timer is started
// and not stopped. Returns data.jobVisit (the shape of the visit above)
export interface CreateJobVisitSummaryRequestBody {
  // 1 to 5000 characters, trimmed
  summary: string;
}

export type CreateJobVisitSummaryResponse =
  | SuccessApiResponse<
      JobVisitTimerResponseData,
      "Job visit summary added successfully"
    >
  | ApiErrorResponse;

// API 37: GET /api/v1/job-visits/:id/summary (200 Job visit summary retrieved successfully)
// Only the leader of the visit's gang
export interface GetJobVisitSummaryResponseData {
  // null when the visit has no summary
  summary: string | null;
}

export type GetJobVisitSummaryResponse =
  | SuccessApiResponse<
      GetJobVisitSummaryResponseData,
      "Job visit summary retrieved successfully"
    >
  | ApiErrorResponse;

// API 38: PATCH /api/v1/job-visits/:id/summary (200 Job visit summary changed successfully)
// Only the leader of the visit's gang, on a planned or ongoing visit whose timer is started
// and not stopped, that has a summary. Replaces it
export type UpdateJobVisitSummaryRequestBody = CreateJobVisitSummaryRequestBody;

export type UpdateJobVisitSummaryResponse =
  | SuccessApiResponse<
      JobVisitTimerResponseData,
      "Job visit summary changed successfully"
    >
  | ApiErrorResponse;

// API 39: DELETE /api/v1/job-visits/:id/summary (200 Job visit summary deleted successfully)
// Only the leader of the visit's gang, on a planned or ongoing visit whose timer is started
// and not stopped, that has a summary. No body. summary becomes null
export type DeleteJobVisitSummaryResponse =
  | SuccessApiResponse<
      JobVisitTimerResponseData,
      "Job visit summary deleted successfully"
    >
  | ApiErrorResponse;

// API 40: GET /api/v1/job-visits/:id/sor-lines (200 Job visit SOR lines retrieved successfully)
// A planner, or the leader of the visit's gang. In contract order
export interface GetJobVisitSorLinesQueryParams {
  // Matches the code or description
  search?: string;
  page?: number;
  limit?: number;
}

export interface GetJobVisitSorLinesResponseData {
  // Both null when the job has no contract, so SOR does not apply
  sorLines: JobVisitSorLine[] | null;
  pagination: Pagination | null;
}

export type GetJobVisitSorLinesResponse =
  | SuccessApiResponse<
      GetJobVisitSorLinesResponseData,
      "Job visit SOR lines retrieved successfully"
    >
  | ApiErrorResponse;

// API 41: PATCH /api/v1/job-visits/:id/sor-lines/:contractSorLineId (200 Job visit SOR quantity recorded successfully)
// Only the leader of the visit's gang, on a planned or ongoing visit whose timer is started
// and not stopped
export interface UpdateJobVisitSorLineRequestBody {
  // From 0 to 1000000. Replaces the saved quantity
  quantity: number;
}

export interface UpdateJobVisitSorLineResponseData {
  sorLine: JobVisitSorLine;
}

export type UpdateJobVisitSorLineResponse =
  | SuccessApiResponse<
      UpdateJobVisitSorLineResponseData,
      "Job visit SOR quantity recorded successfully"
    >
  | ApiErrorResponse;

// ============================================================================
// API 42: GET /api/v1/job-visits/:id/sor-lines/available
// ============================================================================

// An SOR line of the job's company that is not on the visit. No rate
export interface JobVisitAvailableSorLine {
  // The id of the SOR line (not a contract line id)
  _id: string;
  code: string;
  description: string;
  unit: "M" | "M2" | "M3" | "EACH" | "HOUR" | "WEEK" | "PAIR" | "ITEM";
}

export interface GetJobVisitAvailableSorLinesQueryParams {
  // Matches the code or description
  search?: string;
  page?: number;
  limit?: number;
}

export interface GetJobVisitAvailableSorLinesResponseData {
  // Both null when the job has no contract, so SOR does not apply
  sorLines: JobVisitAvailableSorLine[] | null;
  pagination: Pagination | null;
}

export type GetJobVisitAvailableSorLinesResponse =
  | SuccessApiResponse<
      GetJobVisitAvailableSorLinesResponseData,
      "Available SOR lines retrieved successfully"
    >
  | ApiErrorResponse;

// ============================================================================
// API 43: POST /api/v1/job-visits/:id/sor-lines (Add extra SOR lines)
// ============================================================================

export interface AddJobVisitSorLinesRequestBody {
  // Ids of SOR lines (from API 42), at least one, at most 100
  sorLineIds: string[];
}

export interface AddJobVisitSorLinesResponseData {
  // The added lines, without rates: isExtra true, contractSorLineId null
  sorLines: JobVisitSorLine[];
}

export type AddJobVisitSorLinesResponse =
  | SuccessApiResponse<
      AddJobVisitSorLinesResponseData,
      "SOR lines added to the job visit successfully"
    >
  | ApiErrorResponse;

// ============================================================================
// API 44: POST /api/v1/job-visits/:id/complete (Complete a visit)
// ============================================================================

export interface CompleteJobVisitRequestBody {
  type: Exclude<JobVisitOutcomeType, "cancelled" | "postponed">;
  // Not empty, at most 2000 characters
  description: string;
}

// The upload URL of the branded PDF is not returned here: request it with API 51
export interface CompleteJobVisitResponseData {
  jobVisit: JobVisitResponseData;
}

export type CompleteJobVisitResponse =
  | SuccessApiResponse<
      CompleteJobVisitResponseData,
      "Job visit completed successfully"
    >
  | ApiErrorResponse;

// ============================================================================
// API 45: PATCH /api/v1/job-visits/:id/status (Cancel or postpone a visit)
// ============================================================================

export interface ChangeJobVisitStatusRequestBody {
  status: "cancelled" | "postponed";
  // The reason: not empty, at most 2000 characters
  description: string;
}

export type ChangeJobVisitStatusResponse =
  | SuccessApiResponse<
      { jobVisit: JobVisitResponseData },
      "Job visit status changed successfully"
    >
  | ApiErrorResponse;

// ============================================================================
// API 46: PATCH /api/v1/job-visits/:id/reschedule (Plan a postponed visit again)
// ============================================================================

export interface RescheduleJobVisitRequestBody {
  // YYYY-MM-DD, or a date and time with its offset. Its day must be after the
  // current visit date and not in the past
  visitDate: string;
}

export type RescheduleJobVisitResponse =
  | SuccessApiResponse<
      { jobVisit: JobVisitResponseData },
      "Job visit planned again successfully"
    >
  | ApiErrorResponse;

// ============================================================================
// API 47: POST /api/v1/job-visits/:id/arrived-at-field (200 Arrival at the field submitted successfully)
// ============================================================================

// No request body. Only the leader of the visit's gang, on an ongoing visit,
// once. The server saves its own time
export interface SubmitJobVisitFieldArrivalResponseData {
  jobVisit: JobVisitResponseData;
}

export type SubmitJobVisitFieldArrivalResponse =
  | SuccessApiResponse<
      SubmitJobVisitFieldArrivalResponseData,
      "Arrival at the field submitted successfully"
    >
  | ApiErrorResponse;

// ============================================================================
// API 48: POST /api/v1/job-visits/:id/branded-pdf (Save the branded PDF)
// ============================================================================

// Only the leader of the visit's gang, on a completed visit, once. Send it
// after S3 answered the PUT of the PDF with 200 (or 412)
export interface SubmitJobVisitBrandedPdfRequestBody {
  // data.pdfUploadUrl.key of the upload URL (API 51) response
  key: string;
}

export type SubmitJobVisitBrandedPdfResponse =
  | SuccessApiResponse<
      { jobVisit: JobVisitResponseData },
      "Branded PDF saved successfully"
    >
  | ApiErrorResponse;

// ============================================================================
// API 49: GET /api/v1/job-visits/:id/branded-pdf (View the branded PDF)
// ============================================================================

export interface GetJobVisitBrandedPdfResponseData {
  // A presigned URL valid for 5 minutes: open it, do not store it
  pdfUrl: string;
}

export type GetJobVisitBrandedPdfResponse =
  | SuccessApiResponse<
      GetJobVisitBrandedPdfResponseData,
      "Branded PDF retrieved successfully"
    >
  | ApiErrorResponse;

// ============================================================================
// API 50: POST /api/v1/job-visits/:id/unblock (Remove the block of a visit)
// ============================================================================

// No request body. Only a roofing planner. The timers stay paused until the
// gang leader resumes them
export type UnblockJobVisitResponse =
  | SuccessApiResponse<
      { jobVisit: JobVisitResponseData },
      "Job visit unblocked successfully"
    >
  | ApiErrorResponse;

// ============================================================================
// API 51: POST /api/v1/job-visits/:id/branded-pdf/upload-url (PDF upload URL)
// ============================================================================

// Where to upload the branded PDF of the completed visit. PUT the file to
// uploadUrl with the headers Content-Type: application/pdf and If-None-Match: *
// within expiresInSeconds. 412 from S3 means the PDF is already uploaded
export interface JobVisitBrandedPdfUploadUrl {
  key: string;
  uploadUrl: string;
  expiresInSeconds: number;
}

// No request body. Only the leader of the visit's gang, on a completed visit
// whose PDF is not saved yet
export interface CreateJobVisitBrandedPdfUploadUrlResponseData {
  pdfUploadUrl: JobVisitBrandedPdfUploadUrl;
}

export type CreateJobVisitBrandedPdfUploadUrlResponse =
  | SuccessApiResponse<
      CreateJobVisitBrandedPdfUploadUrlResponseData,
      "Branded PDF upload URL created successfully"
    >
  | ApiErrorResponse;

// ============================================================================
// API 52: PATCH /api/v1/job-visits/:id/timers/:userId (Correct a person's times)
// ============================================================================

// Only a roofing planner, and only when no timer of the visit is running or
// paused. Send startedAt, endedAt or both
export interface ChangeJobVisitTimesRequestBody {
  // A date and time with its offset, on the visit date in UK time
  startedAt?: string;
  endedAt?: string;
  // Not empty, at most 2000 characters
  reason: string;
}

export type ChangeJobVisitTimesResponse =
  | SuccessApiResponse<
      { jobVisit: JobVisitResponseData },
      "Job visit times changed successfully"
    >
  | ApiErrorResponse;

// ============================================================================
// API 53: GET /api/v1/job-visits/:id/history (What happened on a visit)
// ============================================================================

// A roofing planner, or the operative who leads the visit's gang today

export type JobVisitHistoryAction =
  | "created"
  | "updated"
  | "deleted"
  | "cancelled"
  | "postponed"
  | "rescheduled"
  | "timersStarted"
  | "timerPaused"
  | "timersPaused"
  | "timerResumed"
  | "timersResumed"
  | "timerStoppedEarly"
  | "timesCorrected"
  | "timeSheetApproved"
  | "arrivedAtField"
  | "scaffoldingRequested"
  | "variationSubmitted"
  | "variationChanged"
  | "variationDeleted"
  | "variationRejected"
  | "variationPdfSaved"
  | "variationSubmittedInConnect"
  | "variationApproved"
  | "variationRequiresNewVisitSet"
  | "riskAssessmentAnswered"
  | "riskAssessmentAnswerChanged"
  | "riskAssessmentAdded"
  | "riskAssessmentChanged"
  | "riskAssessmentDeleted"
  | "methodStatementAdded"
  | "methodStatementChanged"
  | "methodStatementDeleted"
  | "leaderNoteAdded"
  | "leaderNoteChanged"
  | "leaderNoteDeleted"
  | "beforePhotosAdded"
  | "beforePhotosDeleted"
  | "afterPhotosAdded"
  | "afterPhotosDeleted"
  | "summaryAdded"
  | "summaryChanged"
  | "summaryDeleted"
  | "sorQuantityRecorded"
  | "sorLinesAdded"
  | "materialRecorded"
  | "completed"
  | "brandedPdfSaved"
  | "unblocked";

// One changed value of a visit
export interface JobVisitHistoryChange {
  // A field of the visit ("summary"), a list ("leaderNotes") or a value inside
  // an item of a list ("riskAssessments.answer")
  field: string;
  // The item of a list that changed, null for a field of the visit
  itemId: string | null;
  // Its readable name, null for a field of the visit
  itemLabel: string | null;
  // The old and new value, their shape depends on field. null when there was
  // none, or it was removed. A file is a signed URL valid for 5 minutes
  from: unknown;
  to: unknown;
}

export interface JobVisitHistoryEntry {
  _id: string;
  jobVisitId: string;
  action: JobVisitHistoryAction;
  changes: JobVisitHistoryChange[];
  // Set for a pause, a cancel or postpone and a time correction
  reason: string | null;
  // null when the user no longer exists
  byUserDetails: JobVisitUser | null;
  // ISO 8601 date-time string, when it happened
  createdAt: string;
}

export interface GetJobVisitHistoriesQueryParams {
  action?: JobVisitHistoryAction;
  // Default 1
  page?: number;
  // 1 to 100, default 10
  limit?: number;
  sortBy?: "createdAt";
  // Default "desc"
  sortOrder?: "asc" | "desc";
}

export type GetJobVisitHistoriesResponse =
  | SuccessApiResponse<
      { jobVisitHistories: JobVisitHistoryEntry[]; pagination: Pagination },
      "Job visit history retrieved successfully"
    >
  | ApiErrorResponse;

// ============================================================================
// API 54: GET /api/v1/job-visits/stats/overview (Time Sheet Stats)
// ============================================================================

// Every visit of every gang, over all time. No parameters
export interface JobVisitStatsOverview {
  // The time worked by everyone on all visits, in whole minutes without pauses
  totalMinutesWorked: number;
  // Different people with a timer on any visit
  operativesCount: number;
  // Visits with at least one timer
  visitsCount: number;
  // Timers running or paused, not in the total yet
  runningTimersCount: number;
}

export type GetJobVisitsStatsOverviewResponse =
  | SuccessApiResponse<
      JobVisitStatsOverview,
      "Job visit stats retrieved successfully"
    >
  | ApiErrorResponse;

// ============================================================================
// API 55: GET /api/v1/job-visits/:id/stats/overview (Stats of One Visit)
// ============================================================================

export interface JobVisitTimeSheetStats {
  // Whole minutes worked by everyone, pauses left out
  totalMinutesWorked: number;
  // Whole minutes everyone's timer was paused
  totalMinutesPaused: number;
  // People with a timer on this visit
  operativesCount: number;
  // Timers running or paused, in neither total yet
  runningTimersCount: number;
}

export type GetJobVisitStatsOverviewResponse =
  | SuccessApiResponse<
      JobVisitTimeSheetStats,
      "Job visit stats retrieved successfully"
    >
  | ApiErrorResponse;

// ============================================================================
// API 56: POST /api/v1/job-visits/:id/timers/:userId/approve (Approve)
// ============================================================================

// Send {} to approve all the time worked
export interface ApproveJobVisitTimeSheetRequestBody {
  // Whole minutes, not more than totalMinutesWorked
  totalMinutesApproved?: number;
  // Required when less than totalMinutesWorked
  reason?: string;
}

export type ApproveJobVisitTimeSheetResponse =
  | SuccessApiResponse<
      { jobVisit: JobVisitResponseData },
      "Time sheet approved successfully"
    >
  | ApiErrorResponse;

// ============================================================================
// API 57: POST /api/v1/job-visits/:id/scaffolding-request (Request Scaffolding)
// ============================================================================

// No request body. Only the leader of the visit's gang, on a planned or ongoing
// visit, once. It only sets scaffoldingRequired to true: no timer changes
export type RequestJobVisitScaffoldingResponse =
  | SuccessApiResponse<
      { jobVisit: JobVisitResponseData },
      "Scaffolding requested successfully"
    >
  | ApiErrorResponse;

// ============================================================================
// APIS 58 AND 59: variations (extra work found on site) of one visit
// ============================================================================

// Only the leader of the visit's gang, on a planned or ongoing visit. A visit
// can have up to 10 variations. Nothing else on the visit changes

// API 58: POST /api/v1/job-visits/:id/variations/image-upload-urls (200 Image upload URLs created successfully)
export interface CreateJobVisitVariationImageUploadUrlsRequestBody {
  // From 1 to 10, one entry per image
  images: { contentType: "image/jpeg" | "image/png" }[];
}

// Send each file to its uploadUrl with PUT (the Content-Type header must be the
// contentType you asked for, and no cookie is sent), then keep the key of every
// image that uploaded. The entries are in the order of the request
export type CreateJobVisitVariationImageUploadUrlsResponse =
  | SuccessApiResponse<
      { imageUploadUrls: JobVisitRiskAssessmentPhotoUploadUrl[] },
      "Image upload URLs created successfully"
    >
  | ApiErrorResponse;

// API 59: POST /api/v1/job-visits/:id/variations (201 Job visit variation submitted successfully)
export interface CreateJobVisitVariationRequestBody {
  title: string;
  description: string;
  // Up to 10 keys returned by API 58 for this visit (not URLs), each once
  images?: string[];
}

// The new variation is the last of jobVisit.variations, with status "draft"
export type CreateJobVisitVariationResponse =
  | SuccessApiResponse<
      { jobVisit: JobVisitResponseData },
      "Job visit variation submitted successfully"
    >
  | ApiErrorResponse;

// ============================================================================
// APIS 60 AND 61: change and delete one variation
// ============================================================================

// Only the leader of the visit's gang, on a variation with status "draft" of a
// planned or ongoing visit. variationId is the _id in jobVisit.variations.
// A variation with a pdf cannot be changed (API 60), but can be deleted

// API 60: PATCH /api/v1/job-visits/:id/variations/:variationId (200 Job visit variation changed successfully)
// Send at least one field. Only the sent fields change
export interface UpdateJobVisitVariationRequestBody {
  title?: string;
  description?: string;
  // The complete list the variation will have, up to 10: the signed URLs (or
  // keys) of the images to keep and the keys of new uploads from API 58.
  // [] removes every image
  images?: string[];
}

export type UpdateJobVisitVariationResponse =
  | SuccessApiResponse<
      { jobVisit: JobVisitResponseData },
      "Job visit variation changed successfully"
    >
  | ApiErrorResponse;

// API 61: DELETE /api/v1/job-visits/:id/variations/:variationId (200 Job visit variation deleted successfully)
export type DeleteJobVisitVariationResponse =
  | SuccessApiResponse<
      { jobVisit: JobVisitResponseData },
      "Job visit variation deleted successfully"
    >
  | ApiErrorResponse;

// ============================================================================
// APIS 62 AND 64: rejection of one variation, with its proof
// ============================================================================

// Only a roofing planner, on a "draft" or "submittedInConnect" variation of a
// visit with any status. A rejection is final

// API 62: POST /api/v1/job-visits/:id/variations/:variationId/rejection-proofs/image-upload-urls (200 Image upload URLs created successfully)
export interface CreateJobVisitVariationRejectionProofUploadUrlsRequestBody {
  // From 1 to 10, one entry per image
  images: { contentType: "image/jpeg" | "image/png" }[];
}

// Upload each file with PUT to its uploadUrl, then send the keys to API 64
export type CreateJobVisitVariationRejectionProofUploadUrlsResponse =
  | SuccessApiResponse<
      { imageUploadUrls: JobVisitRiskAssessmentPhotoUploadUrl[] },
      "Image upload URLs created successfully"
    >
  | ApiErrorResponse;

// API 64: POST /api/v1/job-visits/:id/variations/:variationId/reject (200 Job visit variation rejected successfully)
export interface RejectJobVisitVariationRequestBody {
  // Required, at most 2000 characters
  reason: string;
  // From 1 to 10 keys returned by API 62 for this variation (not URLs), each once
  proofs: string[];
}

export type RejectJobVisitVariationResponse =
  | SuccessApiResponse<
      { jobVisit: JobVisitResponseData },
      "Job visit variation rejected successfully"
    >
  | ApiErrorResponse;

// ============================================================================
// APIS 65 AND 66: the PDF of one variation
// ============================================================================

// Only a roofing planner, on a "draft" variation that has a price (API 70), of a
// visit with any status. The PDF can be replaced until the variation is
// submitted in Connect

// API 65: POST /api/v1/job-visits/:id/variations/:variationId/pdf/upload-url (200 Variation PDF upload URL created successfully)
// No request body. PUT the file to uploadUrl with the header
// Content-Type: application/pdf within expiresInSeconds, then send the key to
// API 66
export interface CreateJobVisitVariationPdfUploadUrlResponseData {
  pdfUploadUrl: {
    key: string;
    uploadUrl: string;
    expiresInSeconds: number;
  };
}

export type CreateJobVisitVariationPdfUploadUrlResponse =
  | SuccessApiResponse<
      CreateJobVisitVariationPdfUploadUrlResponseData,
      "Variation PDF upload URL created successfully"
    >
  | ApiErrorResponse;

// API 66: POST /api/v1/job-visits/:id/variations/:variationId/pdf (200 Variation PDF saved successfully)
export interface SubmitJobVisitVariationPdfRequestBody {
  // The key returned by API 65 for this variation (not a URL)
  key: string;
}

export type SubmitJobVisitVariationPdfResponse =
  | SuccessApiResponse<
      { jobVisit: JobVisitResponseData },
      "Variation PDF saved successfully"
    >
  | ApiErrorResponse;

// ============================================================================
// API 63: GET /api/v1/job-visits/:id/variations
// (200 Job visit variations retrieved successfully)
// ============================================================================

// For a roofing planner or operative. Newest first
export interface GetJobVisitVariationsQuery {
  // 1 or more, default 1
  page?: number;
  // 1 to 100, default 10
  limit?: number;
}

export interface GetJobVisitVariationsResponseData {
  variations: JobVisitVariation[];
  pagination: Pagination;
}

export type GetJobVisitVariationsResponse =
  | SuccessApiResponse<
      GetJobVisitVariationsResponseData,
      "Job visit variations retrieved successfully"
    >
  | ApiErrorResponse;

// ============================================================================
// API 67: one variation submitted in Connect
// ============================================================================

// Only a roofing planner, on a "draft" variation that has a pdf, of a visit with
// any status. It records that the planner sent it in Connect by hand: nothing is
// sent to Connect. Afterwards the variation and its pdf cannot be changed, and
// the leader cannot delete it

// API 67: POST /api/v1/job-visits/:id/variations/:variationId/submit-in-connect (200 Variation submitted in Connect successfully)
// No request body
export type SubmitJobVisitVariationInConnectResponse =
  | SuccessApiResponse<
      { jobVisit: JobVisitResponseData },
      "Variation submitted in Connect successfully"
    >
  | ApiErrorResponse;

// ============================================================================
// APIS 68 AND 69: approval of one variation, with its proof
// ============================================================================

// Only a roofing planner, on a "submittedInConnect" variation with a price
// (API 70), of a visit with any status. An approval is final

// API 68: POST /api/v1/job-visits/:id/variations/:variationId/approval-proofs/image-upload-urls (200 Image upload URLs created successfully)
export interface CreateJobVisitVariationApprovalProofUploadUrlsRequestBody {
  // From 1 to 10, one entry per image
  images: { contentType: "image/jpeg" | "image/png" }[];
}

// Upload each file with PUT to its uploadUrl, then send the keys to API 69
export type CreateJobVisitVariationApprovalProofUploadUrlsResponse =
  | SuccessApiResponse<
      { imageUploadUrls: JobVisitRiskAssessmentPhotoUploadUrl[] },
      "Image upload URLs created successfully"
    >
  | ApiErrorResponse;

// API 69: POST /api/v1/job-visits/:id/variations/:variationId/approve (200 Job visit variation approved successfully)
export interface ApproveJobVisitVariationRequestBody {
  // From 1 to 10 keys returned by API 68 for this variation (not URLs), each once
  approvedProofs: string[];
}

export type ApproveJobVisitVariationResponse =
  | SuccessApiResponse<
      { jobVisit: JobVisitResponseData },
      "Job visit variation approved successfully"
    >
  | ApiErrorResponse;

// ============================================================================
// API 70: the price of one variation
// ============================================================================

// Only a roofing planner, on a "draft" or "submittedInConnect" variation of a
// visit with any status. It can be sent again until the variation is approved or
// rejected

// API 70: PATCH /api/v1/job-visits/:id/variations/:variationId/price (200 Job visit variation price saved successfully)
export interface UpdateJobVisitVariationPriceRequestBody {
  // Required. The price of the whole variation in whole pence, above 0
  totalPriceInPence: number;
}

export type UpdateJobVisitVariationPriceResponse =
  | SuccessApiResponse<
      { jobVisit: JobVisitResponseData },
      "Job visit variation price saved successfully"
    >
  | ApiErrorResponse;

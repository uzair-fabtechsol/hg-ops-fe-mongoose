// Types for the Job API (/api/v1/jobs), for the frontend only. This file has no
// imports and describes JSON values only, so copy it into the frontend project
// as it is. No backend code imports it. The guide is
// docs/api-integration-guides/jobApiIntegrationGuide.md.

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
// for a 4xx and "error" for a 5xx. data is null, except for the errors below
export type ApiErrorResponse = {
  status: "fail" | "error";
  message: string;
  data:
    | ValidationErrorData
    | JobInUseErrorData
    | DeleteJobBlockedErrorData
    | GangChangeBlockedErrorData
    | null;
};

// data of a 400 "Validation failed", and of the 400 an update gets when the job
// would break the Connect or private rules. field is the name of the invalid
// value (e.g. "contractId"), or "" for an error about the whole body or query
// (e.g. an unknown field, or an empty update)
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

export type JobType = "roofing" | "scaffolding";

// connect: came through the Connect platform. private: a private client
export type JobSource = "connect" | "private";

// new: waiting for a gang. allocated: a gang is assigned
export type JobStatus = "new" | "allocated" | "inProgress" | "completed";

// In decimal degrees
export interface JobLocation {
  // -90 to 90
  lat: number;
  // -180 to 180
  lng: number;
}

export interface JobCompany {
  _id: string;
  type: "roofing" | "scaffolding";
  registeredBusinessName: string;
  companyNumber: string | null;
  vatNumber: string | null;
  email: string;
  phone: string | null;
  fullAddress: string;
  status: "active" | "inactive";
  // ISO 8601 date-time strings
  createdAt: string;
  updatedAt: string;
}

export interface JobClient {
  _id: string;
  fullName: string;
  clientType: "individual" | "business";
  registeredBusinessName: string | null;
  companyNumber: string | null;
  vatNumber: string | null;
  email: string;
  phone: string;
  fullAddress: string;
  source: {
    type: "private" | "platform";
    platformName: string | null;
    platformReference: string | null;
    description: string | null;
  };
  status: "active" | "inactive";
  notes: string | null;
  // ISO 8601 date-time strings
  createdAt: string;
  updatedAt: string;
  // Ids of the companies the client works with
  companyIds: string[];
}

// The contract without its SOR lines
export interface JobContract {
  _id: string;
  // "CON-" and 6 characters
  code: string;
  title: string;
  reference: string;
  description: string;
  clientId: string;
  companyId: string;
  // ISO 8601 date-time strings
  startDate: string;
  endDate: string;
  status: "active" | "inactive";
  createdAt: string;
  updatedAt: string;
}

export interface JobPriorityRule {
  _id: string;
  title: string;
  description: string;
  targetDays: number;
  // ISO 8601 date-time strings
  createdAt: string;
  updatedAt: string;
}

export interface JobAssignmentGang {
  _id: string;
  gangCode: string;
  type: JobType;
  status: "active" | "inactive";
}

// The gang a job is assigned to. The gang is stored on the job, so the
// assignment has no _id or dates of its own
export interface JobAssignment {
  // null if the gang no longer exists
  gangDetails: JobAssignmentGang | null;
}

// A job. companyId, clientId, contractId and priorityRuleId are not sent: the
// ids are in the ...Details records
export interface Job {
  _id: string;
  // Unique, "JOB-" and 6 characters, made by the server. Never changes
  code: string;
  title: string;
  jobType: JobType;
  source: JobSource;
  // null for private jobs. Several jobs can share one
  connectReference: string | null;
  address: string;
  location: JobLocation;
  // ISO 8601 date-time strings at 00:00 UTC, or null
  clientDueDate: string | null;
  plannedDueDate: string | null;
  // Whole pence (85000 = £850.00). Set for private jobs, null for Connect jobs
  fixedPriceInPence: number | null;
  status: JobStatus;
  // ISO 8601 date-time strings
  createdAt: string;
  updatedAt: string;
  // null only if the record no longer exists
  companyDetails: JobCompany | null;
  clientDetails: JobClient | null;
  // null for jobs without a contract
  contractDetails: JobContract | null;
  priorityRuleDetails: JobPriorityRule | null;
  // null until a gang is assigned
  jobAssignmentDetails: JobAssignment | null;
}

// The readable name of each changed field
export type JobChangeField =
  | "code"
  | "title"
  | "jobType"
  | "source"
  | "connectReference"
  | "company"
  | "client"
  | "contract"
  | "address"
  | "location"
  | "assignedGang"
  | "priority"
  | "clientDueDate"
  | "plannedDueDate"
  | "fixedPrice"
  | "status";

// One changed field. Values are readable text: names instead of ids, dates as
// YYYY-MM-DD, fixedPrice in pounds ("850.00"), location as "lat, lng",
// assignedGang as "<type> <gangCode>"
export interface JobChange {
  field: JobChangeField;
  // null when the field was empty before
  fromValue: string | null;
  // null when the field was cleared or the job was deleted
  toValue: string | null;
}

// The user who made a change
export interface JobChangedBy {
  _id: string;
  fullName: string;
  email: string | null;
  role: string;
}

// One change of a job. changedByUserId is not sent: the id is
// changedByUserDetails._id
export interface JobChangeHistory {
  _id: string;
  jobId: string;
  action: "updated" | "deleted";
  changes: JobChange[];
  // Set when the priority or a due date changed
  reason: string | null;
  // ISO 8601 date-time string. Entries are never edited
  createdAt: string;
  // null if that user no longer exists
  changedByUserDetails: JobChangedBy | null;
}

// A job with its change history, newest first
export interface JobWithHistory extends Job {
  jobChangeHistoryDetails: JobChangeHistory[];
}

// A response holding one job
export interface JobResponseData {
  job: JobWithHistory;
}

// ============================================================================
// API 1: POST /api/v1/jobs (Create a job)
// ============================================================================

// Which fields are required or not allowed depends on source (see the guide)
export interface CreateJobRequestBody {
  title: string;
  jobType: JobType;
  source: JobSource;
  // Connect: required. Private: not allowed
  connectReference?: string;
  companyId: string;
  clientId: string;
  // Connect: required. Private: not allowed
  contractId?: string;
  address: string;
  location: JobLocation;
  priorityRuleId: string;
  // YYYY-MM-DD. Connect: required. Private: optional
  clientDueDate?: string;
  // YYYY-MM-DD
  plannedDueDate?: string;
  // In pounds, > 0, at most 2 decimals. Private: required. Connect: not allowed
  fixedPrice?: number;
}

// The new job, without jobChangeHistoryDetails (a new job has no history yet)
export interface CreateJobResponseData {
  job: Job;
}

export type CreateJobResponse =
  | SuccessApiResponse<CreateJobResponseData, "Job created successfully">
  | ApiErrorResponse;

// ============================================================================
// API 2: GET /api/v1/jobs (List jobs)
// ============================================================================

// Sent as URL query parameters (so as strings); every one is optional
export interface GetJobsQueryParams {
  // Case-insensitive, matches part of code, title, address or connectReference
  search?: string;
  jobType?: JobType;
  source?: JobSource;
  status?: JobStatus;
  companyId?: string;
  clientId?: string;
  contractId?: string;
  priorityRuleId?: string;
  // Only the jobs assigned to this gang
  gangId?: string;
  // Integer >= 1, default 1
  page?: number;
  // Integer 1 to 100, default 10
  limit?: number;
  // Default "createdAt"
  sortBy?:
    "createdAt" | "clientDueDate" | "plannedDueDate" | "address" | "status";
  // Default "desc" (newest first)
  sortOrder?: "asc" | "desc";
}

// List items have no jobChangeHistoryDetails
export interface GetJobsResponseData {
  jobs: Job[];
  pagination: Pagination;
}

export type GetJobsResponse =
  | SuccessApiResponse<GetJobsResponseData, "Jobs retrieved successfully">
  | ApiErrorResponse;

// ============================================================================
// API 10: GET /api/v1/jobs/today (Today's jobs of the operative's gang)
// ============================================================================

// Roofing operatives only. The gang is the signed-in operative's own gang. Today
// is the UK day (Europe/London). Sent as URL query parameters; every one is
// optional
export interface GetTodayJobsQueryParams {
  // Integer >= 1, default 1
  page?: number;
  // Integer 1 to 100, default 10
  limit?: number;
}

// Jobs with a planned or completed visit today, newest first, once each. List
// items have no jobChangeHistoryDetails
export interface GetTodayJobsResponseData {
  jobs: Job[];
  pagination: Pagination;
}

export type GetTodayJobsResponse =
  | SuccessApiResponse<
      GetTodayJobsResponseData,
      "Today's jobs retrieved successfully"
    >
  | ApiErrorResponse;

// ============================================================================
// API 3: GET /api/v1/jobs/:id (One job)
// ============================================================================

export type GetJobDetailsResponse =
  | SuccessApiResponse<JobResponseData, "Job retrieved successfully">
  | ApiErrorResponse;

// ============================================================================
// API 4: PATCH /api/v1/jobs/:id (Update a job)
// ============================================================================

// Send only what changes, at least one field besides reason. null clears a
// value. status cannot be changed
export interface UpdateJobRequestBody {
  jobType?: JobType;
  source?: JobSource;
  connectReference?: string | null;
  companyId?: string;
  clientId?: string;
  contractId?: string | null;
  address?: string;
  // Both coordinates. Cannot be cleared
  location?: JobLocation;
  priorityRuleId?: string;
  clientDueDate?: string | null;
  plannedDueDate?: string | null;
  fixedPrice?: number | null;
  // Not empty. Required when the priority or a due date changes
  reason?: string;
}

// data of the 400 when the job type, company or contract cannot change because
// the job has visits
export interface JobInUseErrorData {
  jobVisits: number;
}

export type UpdateJobResponse =
  | SuccessApiResponse<JobResponseData, "Job updated successfully">
  | ApiErrorResponse;

// ============================================================================
// API 5: DELETE /api/v1/jobs/:id (Delete a job)
// ============================================================================

// data of the 400 when a job cannot be moved to another gang or taken off its
// gang because it has visits, planned, completed or cancelled
export interface GangChangeBlockedErrorData {
  jobVisits: number;
}

// data of the 400 "This job cannot be deleted because it is used ..."
export interface DeleteJobBlockedErrorData {
  jobVisits: number;
  jobAssignments: number;
}

export type DeleteJobResponse =
  SuccessApiResponse<null, "Job deleted successfully"> | ApiErrorResponse;

// ============================================================================
// API 6: GET /api/v1/jobs/stats/overview (Job counts)
// ============================================================================

export interface JobStats {
  totalJobs: number;
  // Status new, waiting for a gang
  newJobs: number;
  // Status allocated or inProgress
  activeJobs: number;
  completedJobs: number;
  // Not completed and past the due date (clientDueDate, or plannedDueDate when
  // there is none). Also counted in newJobs or activeJobs
  overdueJobs: number;
}

export type GetJobStatsResponse =
  | SuccessApiResponse<JobStats, "Job stats retrieved successfully">
  | ApiErrorResponse;

// ============================================================================
// API 7: POST /api/v1/jobs/:id/assignments (Assign a gang)
// ============================================================================

export interface AssignGangToJobRequestBody {
  gangId: string;
}

// The job is returned with status "allocated" and its jobAssignmentDetails
export type AssignGangToJobResponse =
  | SuccessApiResponse<JobResponseData, "Job assigned to gang successfully">
  | ApiErrorResponse;

// ============================================================================
// API 8: PATCH /api/v1/jobs/:id/assignments (Move a job to another gang)
// ============================================================================

// The same body as API 7. The gang must differ from the job's current gang
export interface ReassignJobGangRequestBody {
  gangId: string;
}

// The job keeps the status "allocated"; jobAssignmentDetails holds the new gang
export type ReassignJobGangResponse =
  | SuccessApiResponse<
      JobResponseData,
      "Job moved to another gang successfully"
    >
  | ApiErrorResponse;

// ============================================================================
// API 9: DELETE /api/v1/jobs/:id/assignments (Take a job off its gang)
// ============================================================================

// No request body. The job is returned with status "new" and
// jobAssignmentDetails null
export type UnassignJobGangResponse =
  | SuccessApiResponse<JobResponseData, "Job unassigned from gang successfully">
  | ApiErrorResponse;

// ============================================================================
// API 11: GET /api/v1/jobs/stats/overview/:gangId (Job counts of one gang)
// ============================================================================

// No request body. The counts are the same as API 6, for the jobs assigned to
// this gang only
export type GetGangJobStatsResponse =
  | SuccessApiResponse<JobStats, "Gang job stats retrieved successfully">
  | ApiErrorResponse;

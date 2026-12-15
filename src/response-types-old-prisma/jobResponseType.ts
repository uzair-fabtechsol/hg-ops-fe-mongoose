// This file is intentionally framework-independent. Copy it directly into a
// frontend project; it has no backend imports and represents JSON values only.

export type ApiErrorResponse = {
  status: "fail" | "error";
  message: string;
  data: unknown;
};

export type JobType = "roofing" | "scaffolding";

export type JobSource = "connect" | "private";

export type JobStatus = "new" | "allocated" | "inProgress" | "completed";

export interface JobLocation {
  lat: number;
  lng: number;
}

export type JobCompanyType = "roofing" | "scaffolding";

export interface JobCompany {
  id: string;
  type: JobCompanyType;
  registeredBusinessName: string;
  companyNumber: string | null;
  vatNumber: string | null;
  email: string;
  phone: string | null;
  fullAddress: string;
  status: "active" | "inactive";
  createdAt: string;
  updatedAt: string;
}

export interface JobClient {
  id: string;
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
  createdAt: string;
  updatedAt: string;
}

export interface JobContract {
  id: string;
  reference: string;
  description: string;
  clientId: string;
  companyId: string;
  startDate: string;
  endDate: string;
  status: "active" | "inactive";
  createdAt: string;
  updatedAt: string;
}

export interface JobPriorityRule {
  id: string;
  title: string;
  description: string;
  targetDays: number;
  createdAt: string;
  updatedAt: string;
}

export interface JobAssignmentGang {
  id: string;
  gangCode: string;
  type: JobType;
  status: "active" | "inactive";
}

export interface JobAssignmentDetails {
  id: string;
  createdAt: string;
  updatedAt: string;
  gangDetails: JobAssignmentGang;
}

export interface Job {
  id: string;
  jobType: JobType;
  source: JobSource;
  // Null for private jobs
  connectReference: string | null;
  address: string;
  location: JobLocation;
  clientDueDate: string | null;
  plannedDueDate: string | null;
  // Whole pence: 599 means £5.99
  fixedPriceInPence: number | null;
  status: JobStatus;
  createdAt: string;
  updatedAt: string;
  companyDetails: JobCompany;
  clientDetails: JobClient;
  // Null for jobs without a contract
  contractDetails: JobContract | null;
  priorityRuleDetails: JobPriorityRule;
  jobAssignmentDetails: JobAssignmentDetails | null;
}

// ============================================================================
// API 1: POST /api/v1/jobs (Create Job)
// ============================================================================

export interface CreateJobRequestBody {
  jobType: JobType;
  source: JobSource;
  // Required for Connect jobs, not allowed for private jobs
  connectReference?: string;
  companyId: string;
  clientId: string;
  // Required for Connect jobs, not allowed for private jobs
  contractId?: string;
  address: string;
  location: JobLocation;
  priorityRuleId: string;
  // YYYY-MM-DD. Required for Connect jobs
  clientDueDate?: string;
  plannedDueDate?: string;
  // In pounds with at most 2 decimals. Required for private jobs, not allowed for Connect jobs
  fixedPrice?: number;
}

export interface CreateJobResponseData {
  job: Job;
}

export type CreateJobResponse =
  | {
      status: "success";
      message: "Job created successfully";
      data: CreateJobResponseData;
    }
  | ApiErrorResponse;

// ============================================================================
// API 2: GET /api/v1/jobs (Get All Jobs)
// ============================================================================

export interface GetJobsQuery {
  // Searches address and connectReference
  search?: string;
  jobType?: JobType;
  source?: JobSource;
  status?: JobStatus;
  companyId?: string;
  clientId?: string;
  contractId?: string;
  priorityRuleId?: string;
  page?: number;
  limit?: number;
  sortBy?:
    "createdAt" | "clientDueDate" | "plannedDueDate" | "address" | "status";
  sortOrder?: "asc" | "desc";
}

export interface JobPagination {
  page: number;
  limit: number;
  totalDocuments: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export type GetJobsResponse =
  | {
      status: "success";
      message: "Jobs retrieved successfully";
      data: { jobs: Job[]; pagination: JobPagination };
    }
  | ApiErrorResponse;

// ============================================================================
// API 3: GET /api/v1/jobs/:id (Get Job Details)
// ============================================================================

export interface JobChange {
  field:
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
  // Readable values. Dates are YYYY-MM-DD, fixedPrice is in pounds
  fromValue: string | null;
  toValue: string | null;
}

export interface JobChangeHistory {
  id: string;
  jobId: string;
  action: "updated" | "deleted";
  changes: JobChange[];
  reason: string | null;
  createdAt: string;
  changedByUserDetails: {
    id: string;
    fullName: string;
    email: string | null;
    role: string;
  };
}

export interface JobWithHistory extends Job {
  // Newest first
  jobChangeHistoryDetails: JobChangeHistory[];
}

export type GetJobDetailsResponse =
  | {
      status: "success";
      message: "Job retrieved successfully";
      data: { job: JobWithHistory };
    }
  | ApiErrorResponse;

// ============================================================================
// API 4: PATCH /api/v1/jobs/:id (Update Job)
// ============================================================================

// Send only what changes, at least one field. null clears a value
export interface UpdateJobRequestBody {
  jobType?: JobType;
  source?: JobSource;
  connectReference?: string | null;
  companyId?: string;
  clientId?: string;
  contractId?: string | null;
  address?: string;
  location?: JobLocation;
  priorityRuleId?: string;
  clientDueDate?: string | null;
  plannedDueDate?: string | null;
  fixedPrice?: number | null;
  // Required when the priority or a due date changes
  reason?: string;
}

export type UpdateJobResponse =
  | {
      status: "success";
      message: "Job updated successfully";
      data: { job: JobWithHistory };
    }
  | ApiErrorResponse;

// ============================================================================
// API 5: DELETE /api/v1/jobs/:id (Delete Job)
// ============================================================================

// `data` of the blocked update and delete errors
export interface JobInUseErrorData {
  jobVisits: number;
}

export interface JobDeleteBlockedErrorData extends JobInUseErrorData {
  jobAssignments: number;
}

export type DeleteJobResponse =
  | { status: "success"; message: "Job deleted successfully"; data: null }
  | ApiErrorResponse;

// ============================================================================
// API 6: GET /api/v1/jobs/stats/overview (Job Stats)
// ============================================================================

export interface JobStats {
  totalJobs: number;
  // Waiting for a gang
  newJobs: number;
  // Allocated or in progress
  activeJobs: number;
  completedJobs: number;
  // Not completed and past the due date
  overdueJobs: number;
}

export type GetJobStatsResponse =
  | {
      status: "success";
      message: "Job stats retrieved successfully";
      data: JobStats;
    }
  | ApiErrorResponse;

// ============================================================================
// API 7: POST /api/v1/jobs/:id/assignments (Assign Gang to Job)
// ============================================================================

export interface AssignGangToJobRequestBody {
  gangId: string;
}

export type AssignGangToJobResponse =
  | {
      status: "success";
      message: "Job assigned to gang successfully";
      data: { job: JobWithHistory };
    }
  | ApiErrorResponse;

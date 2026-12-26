// Types for the Audit Log API (/api/v1/audit-logs), for the frontend only. This
// file has no imports and describes JSON values only, so copy it into the
// frontend project as it is. No backend code imports it. The guide is
// docs/api-integration-guides/auditLogApiIntegrationGuide.md.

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
// for a 4xx and "error" for a 5xx. data is null, except for a validation error.
export type ApiErrorResponse = {
  status: "fail" | "error";
  message: string;
  data: ValidationErrorData | null;
};

// data of a 400 "Validation failed". field is the name of the invalid query
// parameter, or "" for an error about the whole query (e.g. an unknown parameter)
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

// The parts of the app a log can belong to. More are added as modules are built
export type AuditLogArea =
  | "auth"
  | "users"
  | "companies"
  | "clients"
  | "contracts"
  | "sorLines"
  | "priorityRules"
  | "variationRules"
  | "roofingRiskAssessments"
  | "roofingMethodStatements"
  | "scaffoldingRiskAssessments"
  | "scaffoldingMethodStatements"
  | "roofingGangSettings"
  | "scaffoldingGangSettings"
  | "gangs"
  | "jobs"
  | "jobVisits"
  | "materialCategories"
  | "suppliers"
  | "materials"
  | "vans"
  | "vanStocks";

export type UserRole =
  | "administrator"
  | "director"
  | "roofingPlanner"
  | "scaffOpsController"
  | "accounts"
  | "roofingOperative"
  | "scaffoldingOperative"
  | "wallboard"
  | "opsLeaderPreSurveys";

// One change of the actor's hourly rate, as stored
export interface AuditLogActorUserRateChange {
  // Whole pence; null for the first rate
  fromRateInPence: number | null;
  toRateInPence: number;
  changeType: "initial" | "increased" | "decreased";
  // The administrator who made the change (not looked up here)
  changedByUserId: string;
  changedAt: string;
  // The day the rate applies from, at 00:00 UTC
  effectiveDate: string;
  reason: string | null;
}

// The user who did the action: the whole stored user without its secrets.
// Only administrators can read audit logs, so pay is included
export interface AuditLogActorUser {
  _id: string;
  fullName: string;
  email: string | null;
  employeeId: string | null;
  accountStatus: "active" | "inactive";
  role: UserRole;
  // Not looked up: the company id only
  companyId: string | null;
  // Whole pence; null for roles without a rate
  hourlyRateInPence: number | null;
  hourlyRateHistory: AuditLogActorUserRateChange[];
  isInspector: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AuditLog {
  _id: string;
  area: AuditLogArea;
  // Short title, e.g. "Company created"
  action: string;
  // What happened, naming the affected record
  description: string;
  // When it happened. Logs are never edited, so there is no updatedAt
  createdAt: string;
  // null when the log has no actor (a system action) or the user no longer
  // exists. Every action recorded today has an actor.
  // actorUserId is not sent: the actor's id is actorUserDetails._id
  actorUserDetails: AuditLogActorUser | null;
}

// ============================================================================
// API 1: GET /api/v1/audit-logs (List audit logs)
// ============================================================================

// Sent as URL query parameters (so as strings); every one is optional
export interface GetAuditLogsQueryParams {
  // Case-insensitive, matches part of action or description
  search?: string;
  area?: AuditLogArea;
  // A user's _id: only the logs of that user
  actorUserId?: string;
  // Integer >= 1, default 1
  page?: number;
  // Integer >= 1, default 10
  limit?: number;
  // Default "createdAt". The API accepts any field name; these are the ones
  // worth sorting on
  sortBy?: "createdAt" | "area" | "action";
  // Default "desc" (newest first)
  sortOrder?: "asc" | "desc";
}

export interface GetAuditLogsResponseData {
  auditLogs: AuditLog[];
  pagination: Pagination;
}

export type GetAuditLogsResponse =
  | SuccessApiResponse<
      GetAuditLogsResponseData,
      "Audit logs retrieved successfully"
    >
  | ApiErrorResponse;

// ============================================================================
// API 2: GET /api/v1/audit-logs/export (Download every log as CSV)
// ============================================================================

// No parameters. On success the body is a CSV file (Content-Type
// text/csv; charset=utf-8, file name audit-logs.csv), read with
// response.blob(). An error before the download starts is a normal JSON
// ApiErrorResponse, so check the Content-Type first.
export type ExportAuditLogsResponse = Blob;

// The columns of the CSV file, in order
export type AuditLogCsvColumn =
  "When (createdAt)" | "Actor" | "Area" | "Action" | "Description";

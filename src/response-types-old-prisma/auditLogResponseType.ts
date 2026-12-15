// This file is intentionally framework-independent. Copy it directly into a
// frontend project; it has no backend imports and represents JSON values only.

export type ApiStatus = "success" | "fail" | "error";

export type SuccessApiResponse<TData, TMessage extends string> = {
  status: "success";
  message: TMessage;
  data: TData;
};

export type ApiErrorResponse = {
  status: "fail" | "error";
  message: string;
  data: unknown;
};

export interface Pagination {
  page: number;
  limit: number;
  totalDocuments: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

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
  | "jobs";

// One change of the actor's hourly rate, as stored
export interface AuditLogActorUserRateChange {
  fromRateInPence: number | null;
  toRateInPence: number;
  changeType: "initial" | "increased" | "decreased";
  changedByUserId: string;
  changedAt: string;
  effectiveDate: string;
  reason: string | null;
}

// The list returns the whole stored user without its secret hashes. A field
// marked ? is left out when the user's record does not store it
export interface AuditLogActorUser {
  id: string;
  fullName: string;
  email?: string | null;
  employeeId?: string | null;
  accountStatus: "active" | "inactive";
  role: string;
  companyId?: string | null;
  hourlyRateInPence?: number | null;
  hourlyRateHistory?: AuditLogActorUserRateChange[];
  isInspector?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AuditLog {
  id: string;
  // null for system actions (e.g. automatic sign-out of an inactive account)
  actorUserDetails: AuditLogActorUser | null;
  area: AuditLogArea;
  action: string;
  description: string;
  createdAt: string;
}

// ============================================================================
// API 1: GET /api/v1/audit-logs (Get All Audit Logs with Pagination & Filters)
// ============================================================================

export interface GetAuditLogsQueryParams {
  search?: string;
  area?: AuditLogArea;
  actorUserId?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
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
// API 2: GET /api/v1/audit-logs/export (Export All Audit Logs)
// ============================================================================

// The endpoint returns a streamed text/csv attachment named audit-logs.csv.
export type ExportAuditLogsResponse = Blob;

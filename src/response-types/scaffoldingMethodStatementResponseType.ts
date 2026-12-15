// Types for the Scaffolding Method Statement API
// (/api/v1/scaffolding-method-statements), for the frontend only. This file has no
// imports and describes JSON values only, so copy it into the frontend project
// as it is. No backend code imports it. The guide is
// docs/api-integration-guides/scaffoldingMethodStatementApiIntegrationGuide.md.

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

// data of a 400 "Validation failed". field is the name of the invalid value
// (e.g. "stepOrder"), or "" for an error about the whole body or query (e.g.
// an unknown field, or an empty update)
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

// The kinds of scaffolding work
export type ScaffoldingActivityType = "erection" | "alteration" | "dismantling";

export type ScaffoldingMethodStatementStatus = "active" | "inactive";

// One step of the scaffolding RAMS method statement
export interface ScaffoldingMethodStatement {
  _id: string;
  // The kind of work the step belongs to; each kind has its own method
  activityType: ScaffoldingActivityType;
  // Position of the step in the method: a whole number 1 to 1000. Not unique
  stepOrder: number;
  // Not unique
  title: string;
  // null when not set
  description: string | null;
  status: ScaffoldingMethodStatementStatus;
  // ISO 8601 date-time strings
  createdAt: string;
  updatedAt: string;
}

// A response holding one scaffolding method statement step
export interface ScaffoldingMethodStatementResponseData {
  scaffoldingMethodStatement: ScaffoldingMethodStatement;
}

// ============================================================================
// API 1: POST /api/v1/scaffolding-method-statements (Create a step)
// ============================================================================

// Every string is trimmed and must not be empty
export interface CreateScaffoldingMethodStatementRequestBody {
  activityType: ScaffoldingActivityType;
  // A JSON number, whole, 1 to 1000
  stepOrder: number;
  title: string;
  // Left out: stored as null. null itself is not accepted here
  description?: string;
  // Default "active"
  status?: ScaffoldingMethodStatementStatus;
}

export type CreateScaffoldingMethodStatementResponse =
  | SuccessApiResponse<
      ScaffoldingMethodStatementResponseData,
      "Scaffolding method statement created successfully"
    >
  | ApiErrorResponse;

// ============================================================================
// API 2: GET /api/v1/scaffolding-method-statements (List steps)
// ============================================================================

// Sent as URL query parameters (so as strings); every one is optional
export interface GetScaffoldingMethodStatementsQueryParams {
  // Case-insensitive, matches part of title or description
  search?: string;
  // Only the steps of this kind of work
  activityType?: ScaffoldingActivityType;
  status?: ScaffoldingMethodStatementStatus;
  // Integer >= 1, default 1
  page?: number;
  // Integer 1 to 100, default 10
  limit?: number;
  // Default "stepOrder"
  sortBy?: "stepOrder" | "createdAt" | "title";
  // Default "asc" (first step first)
  sortOrder?: "asc" | "desc";
}

export interface GetScaffoldingMethodStatementsResponseData {
  scaffoldingMethodStatements: ScaffoldingMethodStatement[];
  pagination: Pagination;
}

export type GetScaffoldingMethodStatementsResponse =
  | SuccessApiResponse<
      GetScaffoldingMethodStatementsResponseData,
      "Scaffolding method statements retrieved successfully"
    >
  | ApiErrorResponse;

// ============================================================================
// API 3: PATCH /api/v1/scaffolding-method-statements/:id (Update a step)
// ============================================================================

// Send at least one field. Every string is trimmed and must not be empty
export interface UpdateScaffoldingMethodStatementRequestBody {
  activityType?: ScaffoldingActivityType;
  stepOrder?: number;
  title?: string;
  // null clears the description
  description?: string | null;
  status?: ScaffoldingMethodStatementStatus;
}

export type UpdateScaffoldingMethodStatementResponse =
  | SuccessApiResponse<
      ScaffoldingMethodStatementResponseData,
      "Scaffolding method statement updated successfully"
    >
  | ApiErrorResponse;

// ============================================================================
// API 4: DELETE /api/v1/scaffolding-method-statements/:id (Delete a step)
// ============================================================================

export type DeleteScaffoldingMethodStatementResponse =
  | SuccessApiResponse<
      null,
      "Scaffolding method statement deleted successfully"
    >
  | ApiErrorResponse;

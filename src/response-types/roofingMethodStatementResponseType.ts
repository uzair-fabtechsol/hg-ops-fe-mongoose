// Types for the Roofing Method Statement API
// (/api/v1/roofing-method-statements), for the frontend only. This file has no
// imports and describes JSON values only, so copy it into the frontend project
// as it is. No backend code imports it. The guide is
// docs/api-integration-guides/roofingMethodStatementApiIntegrationGuide.md.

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

export type RoofingMethodStatementStatus = "active" | "inactive";

// One step of the roofing RAMS method statement
export interface RoofingMethodStatement {
  _id: string;
  // Position of the step in the method: a whole number 1 to 1000. Not unique
  stepOrder: number;
  // Not unique
  title: string;
  // null when not set
  description: string | null;
  status: RoofingMethodStatementStatus;
  // ISO 8601 date-time strings
  createdAt: string;
  updatedAt: string;
}

// A response holding one roofing method statement step
export interface RoofingMethodStatementResponseData {
  roofingMethodStatement: RoofingMethodStatement;
}

// ============================================================================
// API 1: POST /api/v1/roofing-method-statements (Create a step)
// ============================================================================

// Every string is trimmed and must not be empty
export interface CreateRoofingMethodStatementRequestBody {
  // A JSON number, whole, 1 to 1000
  stepOrder: number;
  title: string;
  // Left out: stored as null. null itself is not accepted here
  description?: string;
  // Default "active"
  status?: RoofingMethodStatementStatus;
}

export type CreateRoofingMethodStatementResponse =
  | SuccessApiResponse<
      RoofingMethodStatementResponseData,
      "Roofing method statement created successfully"
    >
  | ApiErrorResponse;

// ============================================================================
// API 2: GET /api/v1/roofing-method-statements (List steps)
// ============================================================================

// Sent as URL query parameters (so as strings); every one is optional
export interface GetRoofingMethodStatementsQueryParams {
  // Case-insensitive, matches part of title or description
  search?: string;
  status?: RoofingMethodStatementStatus;
  // Integer >= 1, default 1
  page?: number;
  // Integer 1 to 100, default 10
  limit?: number;
  // Default "stepOrder"
  sortBy?: "stepOrder" | "createdAt" | "title";
  // Default "asc" (first step first)
  sortOrder?: "asc" | "desc";
}

export interface GetRoofingMethodStatementsResponseData {
  roofingMethodStatements: RoofingMethodStatement[];
  pagination: Pagination;
}

export type GetRoofingMethodStatementsResponse =
  | SuccessApiResponse<
      GetRoofingMethodStatementsResponseData,
      "Roofing method statements retrieved successfully"
    >
  | ApiErrorResponse;

// ============================================================================
// API 3: PATCH /api/v1/roofing-method-statements/:id (Update a step)
// ============================================================================

// Send at least one field. Every string is trimmed and must not be empty
export interface UpdateRoofingMethodStatementRequestBody {
  stepOrder?: number;
  title?: string;
  // null clears the description
  description?: string | null;
  status?: RoofingMethodStatementStatus;
}

export type UpdateRoofingMethodStatementResponse =
  | SuccessApiResponse<
      RoofingMethodStatementResponseData,
      "Roofing method statement updated successfully"
    >
  | ApiErrorResponse;

// ============================================================================
// API 4: DELETE /api/v1/roofing-method-statements/:id (Delete a step)
// ============================================================================

export type DeleteRoofingMethodStatementResponse =
  | SuccessApiResponse<null, "Roofing method statement deleted successfully">
  | ApiErrorResponse;

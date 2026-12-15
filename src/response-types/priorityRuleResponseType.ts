// Types for the Priority Rule API (/api/v1/priority-rules), for the frontend
// only. This file has no imports and describes JSON values only, so copy it
// into the frontend project as it is. No backend code imports it. The guide is
// docs/api-integration-guides/priorityRuleApiIntegrationGuide.md.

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
// (e.g. "title"), or "" for an error about the whole body or query (e.g. an
// unknown field, or an empty update)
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

export interface PriorityRule {
  _id: string;
  // Not unique
  title: string;
  description: string;
  // Integer >= 1
  targetDays: number;
  // ISO 8601 date-time strings
  createdAt: string;
  updatedAt: string;
}

// A response holding one priority rule
export interface PriorityRuleResponseData {
  priorityRule: PriorityRule;
}

// ============================================================================
// API 1: POST /api/v1/priority-rules (Create a rule)
// ============================================================================

// The strings are trimmed and must not be empty
export interface CreatePriorityRuleRequestBody {
  title: string;
  description: string;
  // Integer 1 to 2147483647, sent as a number
  targetDays: number;
}

export type CreatePriorityRuleResponse =
  | SuccessApiResponse<
      PriorityRuleResponseData,
      "Priority rule created successfully"
    >
  | ApiErrorResponse;

// ============================================================================
// API 2: GET /api/v1/priority-rules (List rules)
// ============================================================================

// Sent as URL query parameters (so as strings); every one is optional
export interface GetPriorityRulesQueryParams {
  // Case-insensitive, matches part of title or description
  search?: string;
  // Only rules with exactly this number of days
  targetDays?: number;
  // Integer >= 1, default 1
  page?: number;
  // Integer 1 to 100, default 10
  limit?: number;
  // Default "createdAt"
  sortBy?: "createdAt" | "title" | "targetDays";
  // Default "desc"
  sortOrder?: "asc" | "desc";
}

export interface GetPriorityRulesResponseData {
  priorityRules: PriorityRule[];
  pagination: Pagination;
}

export type GetPriorityRulesResponse =
  | SuccessApiResponse<
      GetPriorityRulesResponseData,
      "Priority rules retrieved successfully"
    >
  | ApiErrorResponse;

// ============================================================================
// API 3: GET /api/v1/priority-rules/:id (One rule)
// ============================================================================

export type GetPriorityRuleDetailsResponse =
  | SuccessApiResponse<
      PriorityRuleResponseData,
      "Priority rule retrieved successfully"
    >
  | ApiErrorResponse;

// ============================================================================
// API 4: PATCH /api/v1/priority-rules/:id (Update a rule)
// ============================================================================

// Send at least one field
export type UpdatePriorityRuleRequestBody =
  Partial<CreatePriorityRuleRequestBody>;

export type UpdatePriorityRuleResponse =
  | SuccessApiResponse<
      PriorityRuleResponseData,
      "Priority rule updated successfully"
    >
  | ApiErrorResponse;

// ============================================================================
// API 5: DELETE /api/v1/priority-rules/:id (Delete a rule)
// ============================================================================

// data of the 400 returned while jobs use the rule
export interface PriorityRuleInUseErrorData {
  jobs: number;
}

export type DeletePriorityRuleResponse =
  | SuccessApiResponse<null, "Priority rule deleted successfully">
  | ApiErrorResponse;

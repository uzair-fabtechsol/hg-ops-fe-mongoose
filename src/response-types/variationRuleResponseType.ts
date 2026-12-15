// Types for the Variation Rule API (/api/v1/variation-rules), for the frontend
// only. This file has no imports and describes JSON values only, so copy it
// into the frontend project as it is. No backend code imports it. The guide is
// docs/api-integration-guides/variationRuleApiIntegrationGuide.md.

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

export type VariationRuleStatus = "active" | "inactive";

export interface VariationRule {
  _id: string;
  // Not unique
  title: string;
  description: string;
  status: VariationRuleStatus;
  // ISO 8601 date-time strings
  createdAt: string;
  updatedAt: string;
}

// A response holding one variation rule
export interface VariationRuleResponseData {
  variationRule: VariationRule;
}

// ============================================================================
// API 1: POST /api/v1/variation-rules (Create a rule)
// ============================================================================

// Every string is trimmed and must not be empty
export interface CreateVariationRuleRequestBody {
  title: string;
  description: string;
  // Default "active"
  status?: VariationRuleStatus;
}

export type CreateVariationRuleResponse =
  | SuccessApiResponse<
      VariationRuleResponseData,
      "Variation rule created successfully"
    >
  | ApiErrorResponse;

// ============================================================================
// API 2: GET /api/v1/variation-rules (List rules)
// ============================================================================

// Sent as URL query parameters (so as strings); every one is optional
export interface GetVariationRulesQueryParams {
  // Case-insensitive, matches part of title or description
  search?: string;
  status?: VariationRuleStatus;
  // Integer >= 1, default 1
  page?: number;
  // Integer 1 to 100, default 10
  limit?: number;
  // Default "createdAt"
  sortBy?: "createdAt" | "title";
  // Default "desc" (newest first)
  sortOrder?: "asc" | "desc";
}

export interface GetVariationRulesResponseData {
  variationRules: VariationRule[];
  pagination: Pagination;
}

export type GetVariationRulesResponse =
  | SuccessApiResponse<
      GetVariationRulesResponseData,
      "Variation rules retrieved successfully"
    >
  | ApiErrorResponse;

// ============================================================================
// API 3: PATCH /api/v1/variation-rules/:id (Update a rule)
// ============================================================================

// Send at least one field. Every string is trimmed and must not be empty
export type UpdateVariationRuleRequestBody =
  Partial<CreateVariationRuleRequestBody>;

export type UpdateVariationRuleResponse =
  | SuccessApiResponse<
      VariationRuleResponseData,
      "Variation rule updated successfully"
    >
  | ApiErrorResponse;

// ============================================================================
// API 4: PATCH /api/v1/variation-rules/:id/status (Change the status)
// ============================================================================

export interface UpdateVariationRuleStatusRequestBody {
  status: VariationRuleStatus;
}

export type UpdateVariationRuleStatusResponse =
  | SuccessApiResponse<
      VariationRuleResponseData,
      "Variation rule status updated successfully"
    >
  | ApiErrorResponse;

// ============================================================================
// API 5: DELETE /api/v1/variation-rules/:id (Delete a rule)
// ============================================================================

export type DeleteVariationRuleResponse =
  | SuccessApiResponse<null, "Variation rule deleted successfully">
  | ApiErrorResponse;

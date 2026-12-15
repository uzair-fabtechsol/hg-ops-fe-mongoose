// Types for the Scaffolding Risk Assessment API (/api/v1/scaffolding-risk-assessments),
// for the frontend only. This file has no imports and describes JSON values
// only, so copy it into the frontend project as it is. No backend code imports
// it. The guide is
// docs/api-integration-guides/scaffoldingRiskAssessmentApiIntegrationGuide.md.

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
// (e.g. "hazardTitle"), or "" for an error about the whole body or query (e.g.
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

export type ScaffoldingRiskAssessmentStatus = "active" | "inactive";

// One risk check of the scaffolding RAMS
export interface ScaffoldingRiskAssessment {
  _id: string;
  // The kinds of work the check applies to: at least one, no duplicates
  activityTypes: ScaffoldingActivityType[];
  // The risk being checked, e.g. working at height. Not unique
  hazardTitle: string;
  // The yes/no question asked about it
  questionText: string;
  // null when not set
  helpText: string | null;
  // true: a "No" answer is a critical failure
  isCritical: boolean;
  // true: the answer needs a photo
  isPhotoRequired: boolean;
  status: ScaffoldingRiskAssessmentStatus;
  // ISO 8601 date-time strings
  createdAt: string;
  updatedAt: string;
}

// A response holding one scaffolding risk assessment
export interface ScaffoldingRiskAssessmentResponseData {
  scaffoldingRiskAssessment: ScaffoldingRiskAssessment;
}

// ============================================================================
// API 1: POST /api/v1/scaffolding-risk-assessments (Create a check)
// ============================================================================

// Every string is trimmed and must not be empty
export interface CreateScaffoldingRiskAssessmentRequestBody {
  // At least one, no duplicates
  activityTypes: ScaffoldingActivityType[];
  hazardTitle: string;
  questionText: string;
  // Left out: stored as null. null itself is not accepted here
  helpText?: string;
  // Default false
  isCritical?: boolean;
  // Default false
  isPhotoRequired?: boolean;
  // Default "active"
  status?: ScaffoldingRiskAssessmentStatus;
}

export type CreateScaffoldingRiskAssessmentResponse =
  | SuccessApiResponse<
      ScaffoldingRiskAssessmentResponseData,
      "Scaffolding risk assessment created successfully"
    >
  | ApiErrorResponse;

// ============================================================================
// API 2: GET /api/v1/scaffolding-risk-assessments (List checks)
// ============================================================================

// Sent as URL query parameters (so as strings); every one is optional
export interface GetScaffoldingRiskAssessmentsQueryParams {
  // Case-insensitive, matches part of hazardTitle, questionText or helpText
  search?: string;
  // Only the checks whose activityTypes contain this type
  activityType?: ScaffoldingActivityType;
  status?: ScaffoldingRiskAssessmentStatus;
  // Integer >= 1, default 1
  page?: number;
  // Integer 1 to 100, default 10
  limit?: number;
  // Default "createdAt"
  sortBy?: "createdAt" | "hazardTitle" | "questionText";
  // Default "desc" (newest first)
  sortOrder?: "asc" | "desc";
}

export interface GetScaffoldingRiskAssessmentsResponseData {
  scaffoldingRiskAssessments: ScaffoldingRiskAssessment[];
  pagination: Pagination;
}

export type GetScaffoldingRiskAssessmentsResponse =
  | SuccessApiResponse<
      GetScaffoldingRiskAssessmentsResponseData,
      "Scaffolding risk assessments retrieved successfully"
    >
  | ApiErrorResponse;

// ============================================================================
// API 3: PATCH /api/v1/scaffolding-risk-assessments/:id (Update a check)
// ============================================================================

// Send at least one field. Every string is trimmed and must not be empty
export interface UpdateScaffoldingRiskAssessmentRequestBody {
  // Replaces the whole list: at least one, no duplicates
  activityTypes?: ScaffoldingActivityType[];
  hazardTitle?: string;
  questionText?: string;
  // null clears the help text
  helpText?: string | null;
  isCritical?: boolean;
  isPhotoRequired?: boolean;
  status?: ScaffoldingRiskAssessmentStatus;
}

export type UpdateScaffoldingRiskAssessmentResponse =
  | SuccessApiResponse<
      ScaffoldingRiskAssessmentResponseData,
      "Scaffolding risk assessment updated successfully"
    >
  | ApiErrorResponse;

// ============================================================================
// API 4: DELETE /api/v1/scaffolding-risk-assessments/:id (Delete a check)
// ============================================================================

export type DeleteScaffoldingRiskAssessmentResponse =
  | SuccessApiResponse<null, "Scaffolding risk assessment deleted successfully">
  | ApiErrorResponse;

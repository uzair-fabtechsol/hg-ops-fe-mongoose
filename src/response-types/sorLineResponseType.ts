// Types for the SOR Line API (/api/v1/sor-lines), for the frontend only. This
// file has no imports and describes JSON values only, so copy it into the
// frontend project as it is. No backend code imports it. The guide is
// docs/api-integration-guides/sorLineApiIntegrationGuide.md.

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

export type CompanyStatus = "active" | "inactive";
export interface Company {
  _id: string;
  // Unique (an exact, case-sensitive match counts as taken)
  registeredBusinessName: string;
  // Company registration number. Unique among the companies that have one
  companyNumber: string | null;
  vatNumber: string | null;
  // Stored in lowercase
  email: string;
  phone: string | null;
  fullAddress: string;
  status: CompanyStatus;
  // ISO 8601 date-time strings
  createdAt: string;
  updatedAt: string;
}

export type SorLineUnit =
  "M2" | "M" | "M3" | "EACH" | "PAIR" | "ITEM" | "HOUR" | "WEEK";

export type SorLineStatus = "active" | "inactive";

export interface SorLine {
  _id: string;
  code: string;
  description: string;
  unit: SorLineUnit;
  // Whole pence (599 is £5.99)
  rateInPence: number;
  status: SorLineStatus;
  // Replaces companyId. null if the company no longer exists
  companyDetails: Company | null;
  // ISO 8601 date-time strings
  createdAt: string;
  updatedAt: string;
}

export interface SorLineResponseData {
  sorLine: SorLine;
}

// ============================================================================
// API 1: POST /api/v1/sor-lines (Create)
// ============================================================================

export interface CreateSorLineRequestBody {
  code: string;
  description: string;
  unit: SorLineUnit;
  // In pounds (5.99), greater than 0, at most 2 decimal places
  rate: number;
  // Default "active"
  status?: SorLineStatus;
  companyId: string;
}

export type CreateSorLineResponse =
  | SuccessApiResponse<SorLineResponseData, "SOR line created successfully">
  | ApiErrorResponse;

// ============================================================================
// API 2: GET /api/v1/sor-lines (List)
// ============================================================================

export interface GetSorLinesQueryParams {
  search?: string;
  status?: SorLineStatus;
  unit?: SorLineUnit;
  companyId?: string;
  page?: number;
  limit?: number;
  sortBy?:
    "createdAt" | "code" | "description" | "unit" | "rateInPence" | "status";
  sortOrder?: "asc" | "desc";
}

export interface GetSorLinesResponseData {
  sorLines: SorLine[];
  pagination: Pagination;
}

export type GetSorLinesResponse =
  | SuccessApiResponse<
      GetSorLinesResponseData,
      "SOR lines retrieved successfully"
    >
  | ApiErrorResponse;

// ============================================================================
// API 3: PATCH /api/v1/sor-lines/:id (Update)
// ============================================================================

// Send at least one field
export type UpdateSorLineRequestBody = Partial<CreateSorLineRequestBody>;

export type UpdateSorLineResponse =
  | SuccessApiResponse<SorLineResponseData, "SOR line updated successfully">
  | ApiErrorResponse;

// ============================================================================
// API 4: DELETE /api/v1/sor-lines/:id (Delete)
// ============================================================================

// data of the 400 returned while contracts use the line
export interface SorLineInUseErrorData {
  contracts: number;
}

export type DeleteSorLineResponse =
  SuccessApiResponse<null, "SOR line deleted successfully"> | ApiErrorResponse;

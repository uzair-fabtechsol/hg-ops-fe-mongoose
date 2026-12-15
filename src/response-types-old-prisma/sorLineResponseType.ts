// This file is intentionally framework-independent. Copy it directly into a
// frontend project; it has no backend imports and represents JSON values only.

export type ApiStatus = "success" | "fail" | "error";

export type SuccessApiResponse<TData, TMessage extends string> = {
  status: "success";
  message: TMessage;
  data: TData;
};

// Every endpoint can also return this shape when validation or an
// application error occurs. `data` may contain error details or be null.
export type ApiErrorResponse = {
  status: "fail" | "error";
  message: string;
  data: unknown;
};

export type SorLineUnit =
  "M2" | "M" | "M3" | "EACH" | "PAIR" | "ITEM" | "HOUR" | "WEEK";

export type SorLineStatus = "active" | "inactive";

export interface SorLineCompany {
  id: string;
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

export interface SorLine {
  id: string;
  code: string;
  description: string;
  unit: SorLineUnit;
  // Whole pence: 599 means £5.99
  rateInPence: number;
  status: SorLineStatus;
  createdAt: string;
  updatedAt: string;
}

// Every SOR line response carries its company, whose id is companyDetails.id
// (null only if the company was deleted)
export interface SorLineWithCompany extends SorLine {
  companyDetails: SorLineCompany | null;
}

// ============================================================================
// API 1: POST /api/v1/sor-lines (Create SOR Line)
// ============================================================================

export interface CreateSorLineRequestBody {
  code: string;
  description: string;
  unit: SorLineUnit;
  // In pounds with at most 2 decimals, e.g. 5.99 (returned as rateInPence)
  rate: number;
  // Defaults to "active"
  status?: SorLineStatus;
  companyId: string;
}

export interface CreateSorLineResponseData {
  sorLine: SorLineWithCompany;
}

export type CreateSorLineResponse =
  | SuccessApiResponse<
      CreateSorLineResponseData,
      "SOR line created successfully"
    >
  | ApiErrorResponse;

// ============================================================================
// API 2: GET /api/v1/sor-lines (Get All SOR Lines with Pagination, Search & Filters)
// ============================================================================

export interface Pagination {
  page: number;
  limit: number;
  totalDocuments: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export type GetSorLinesSortBy =
  "createdAt" | "code" | "description" | "unit" | "rateInPence" | "status";

export interface GetSorLinesQuery {
  search?: string;
  status?: SorLineStatus;
  unit?: SorLineUnit;
  companyId?: string;
  page?: number;
  limit?: number;
  sortBy?: GetSorLinesSortBy;
  sortOrder?: "asc" | "desc";
}

export interface GetSorLinesResponseData {
  sorLines: SorLineWithCompany[];
  pagination: Pagination;
}

export type GetSorLinesResponse =
  | SuccessApiResponse<
      GetSorLinesResponseData,
      "SOR lines retrieved successfully"
    >
  | ApiErrorResponse;

// ============================================================================
// API 3: PATCH /api/v1/sor-lines/:id (Update SOR Line)
// ============================================================================

// Send at least one field
export interface UpdateSorLineRequestBody {
  code?: string;
  description?: string;
  unit?: SorLineUnit;
  // In pounds with at most 2 decimals, e.g. 5.99 (returned as rateInPence)
  rate?: number;
  status?: SorLineStatus;
  companyId?: string;
}

export interface UpdateSorLineResponseData {
  sorLine: SorLineWithCompany;
}

export type UpdateSorLineResponse =
  | SuccessApiResponse<
      UpdateSorLineResponseData,
      "SOR line updated successfully"
    >
  | ApiErrorResponse;

// ============================================================================
// API 4: DELETE /api/v1/sor-lines/:id (Delete SOR Line)
// ============================================================================

export type DeleteSorLineResponseData = null;

export type DeleteSorLineResponse =
  | SuccessApiResponse<
      DeleteSorLineResponseData,
      "SOR line deleted successfully"
    >
  | ApiErrorResponse;

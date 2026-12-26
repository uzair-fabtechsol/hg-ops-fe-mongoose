// Types for the Van API (/api/v1/vans), for the frontend only. This
// file has no imports and describes JSON values only, so copy it into the
// frontend project as it is. No backend code imports it. The guide is
// docs/api-integration-guides/vanApiIntegrationGuide.md.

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
// (e.g. "name"), or "" for an error about the whole body or query (e.g. an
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

export type VanStatus = "active" | "inactive";

export interface VanGang {
  _id: string;
  gangCode: string;
  type: "roofing" | "scaffolding";
  status: "active" | "inactive";
}

export interface Van {
  _id: string;
  // Unique, in capitals
  registrationNumber: string;
  // Unique, ignoring capitals
  name: string;
  // null when the van has no gang
  gangDetails: VanGang | null;
  description: string | null;
  status: VanStatus;
  // ISO 8601 date-time strings
  createdAt: string;
  updatedAt: string;
}

export interface VanResponseData {
  van: Van;
}

export interface CreateVanRequestBody {
  registrationNumber: string;
  name: string;
  // A roofing gang without a van. null or left out: unassigned
  gangId?: string | null;
  description?: string | null;
  // Default "active"
  status?: VanStatus;
}

export interface GetVansQueryParams {
  search?: string;
  gangId?: string;
  status?: VanStatus;
  sortBy?: "createdAt" | "name" | "registrationNumber" | "status";
  page?: number;
  limit?: number;
  sortOrder?: "asc" | "desc";
}

export interface GetVansResponseData {
  vans: Van[];
  pagination: Pagination;
}

// Send at least one field
export type UpdateVanRequestBody = Partial<CreateVanRequestBody>;

// ============================================================================
// API 1: POST /api/v1/vans (Create)
// ============================================================================

export type CreateVanResponse =
  | SuccessApiResponse<VanResponseData, "Van created successfully">
  | ApiErrorResponse;

// ============================================================================
// API 2: GET /api/v1/vans (List)
// ============================================================================

export type GetVansResponse =
  | SuccessApiResponse<GetVansResponseData, "Vans retrieved successfully">
  | ApiErrorResponse;

// ============================================================================
// API 3: GET /api/v1/vans/:id (Details)
// ============================================================================

export type GetVanResponse =
  | SuccessApiResponse<VanResponseData, "Van retrieved successfully">
  | ApiErrorResponse;

// ============================================================================
// API 4: PATCH /api/v1/vans/:id (Update)
// ============================================================================

export type UpdateVanResponse =
  | SuccessApiResponse<VanResponseData, "Van updated successfully">
  | ApiErrorResponse;

// ============================================================================
// API 5: DELETE /api/v1/vans/:id (Delete)
// ============================================================================

export type DeleteVanResponse =
  SuccessApiResponse<null, "Van deleted successfully"> | ApiErrorResponse;

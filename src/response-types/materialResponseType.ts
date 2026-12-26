// Types for the Material API (/api/v1/materials), for the frontend only. This
// file has no imports and describes JSON values only, so copy it into the
// frontend project as it is. No backend code imports it. The guide is
// docs/api-integration-guides/materialApiIntegrationGuide.md.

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
// (e.g. "unit"), or "" for an error about the whole body or query (e.g. an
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

export type MaterialStatus = "active" | "inactive";

export type MaterialUnit = "each" | "metre" | "kg" | "roll" | "pack" | "box";

export interface MaterialCategoryDetails {
  _id: string;
  title: string;
  description: string | null;
  status: "active" | "inactive";
  createdAt: string;
  updatedAt: string;
}

export interface Material {
  _id: string;
  categoryDetails: MaterialCategoryDetails;
  // Unique within its category, ignoring capitals
  title: string;
  description: string | null;
  unit: MaterialUnit;
  // The price of one unit in whole pence. null until a price is given
  priceInPence: number | null;
  status: MaterialStatus;
  // ISO 8601 date-time strings
  createdAt: string;
  updatedAt: string;
}

export interface MaterialResponseData {
  material: Material;
}

export interface CreateMaterialRequestBody {
  categoryId: string;
  title: string;
  description?: string | null;
  unit: MaterialUnit;
  // The price of one unit in pounds, e.g. 5.99
  price: number;
  // Default "active"
  status?: MaterialStatus;
}

export interface GetMaterialsQueryParams {
  search?: string;
  categoryId?: string;
  unit?: MaterialUnit;
  status?: MaterialStatus;
  sortBy?: "createdAt" | "title" | "status";
  page?: number;
  limit?: number;
  sortOrder?: "asc" | "desc";
}

export interface GetMaterialsResponseData {
  materials: Material[];
  pagination: Pagination;
}

// Send at least one field
export type UpdateMaterialRequestBody = Partial<CreateMaterialRequestBody>;

// ============================================================================
// API 1: POST /api/v1/materials (Create)
// ============================================================================

export type CreateMaterialResponse =
  | SuccessApiResponse<MaterialResponseData, "Material created successfully">
  | ApiErrorResponse;

// ============================================================================
// API 2: GET /api/v1/materials (List)
// ============================================================================

export type GetMaterialsResponse =
  | SuccessApiResponse<
      GetMaterialsResponseData,
      "Materials retrieved successfully"
    >
  | ApiErrorResponse;

// ============================================================================
// API 3: GET /api/v1/materials/:id (Details)
// ============================================================================

export type GetMaterialResponse =
  | SuccessApiResponse<MaterialResponseData, "Material retrieved successfully">
  | ApiErrorResponse;

// ============================================================================
// API 4: PATCH /api/v1/materials/:id (Update)
// ============================================================================

export type UpdateMaterialResponse =
  | SuccessApiResponse<MaterialResponseData, "Material updated successfully">
  | ApiErrorResponse;

// ============================================================================
// API 5: DELETE /api/v1/materials/:id (Delete)
// ============================================================================

export type DeleteMaterialResponse =
  SuccessApiResponse<null, "Material deleted successfully"> | ApiErrorResponse;

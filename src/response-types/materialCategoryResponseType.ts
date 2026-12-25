// Types for the Material Category API (/api/v1/material-categories), for the frontend only. This
// file has no imports and describes JSON values only, so copy it into the
// frontend project as it is. No backend code imports it. The guide is
// docs/api-integration-guides/materialCategoryApiIntegrationGuide.md.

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
// for a 4xx and "error" for a 5xx. data is null, except for a validation error
// and a category that is still in use.
export type ApiErrorResponse = {
  status: "fail" | "error";
  message: string;
  data: ValidationErrorData | CategoryInUseErrorData | null;
};

// data of the 400 for deleting a category that is in use
export interface CategoryInUseErrorData {
  materials: number;
  suppliers: number;
}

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

export type MaterialCategoryStatus = "active" | "inactive";

export interface MaterialCategory {
  _id: string;
  // Unique, ignoring capitals
  title: string;
  description: string | null;
  status: MaterialCategoryStatus;
  // ISO 8601 date-time strings
  createdAt: string;
  updatedAt: string;
}

export interface MaterialCategoryResponseData {
  materialCategory: MaterialCategory;
}

// ============================================================================
// API 1: POST /api/v1/material-categories (Create)
// ============================================================================

export interface CreateMaterialCategoryRequestBody {
  title: string;
  description?: string | null;
  // Default "active"
  status?: MaterialCategoryStatus;
}

export type CreateMaterialCategoryResponse =
  | SuccessApiResponse<
      MaterialCategoryResponseData,
      "Material category created successfully"
    >
  | ApiErrorResponse;

// ============================================================================
// API 2: GET /api/v1/material-categories (List)
// ============================================================================

export interface GetMaterialCategoriesQueryParams {
  search?: string;
  status?: MaterialCategoryStatus;
  sortBy?: "createdAt" | "title" | "status";
  page?: number;
  limit?: number;
  sortOrder?: "asc" | "desc";
}

export interface GetMaterialCategoriesResponseData {
  materialCategories: MaterialCategory[];
  pagination: Pagination;
}

export type GetMaterialCategoriesResponse =
  | SuccessApiResponse<
      GetMaterialCategoriesResponseData,
      "Material categories retrieved successfully"
    >
  | ApiErrorResponse;

// ============================================================================
// API 3: GET /api/v1/material-categories/:id (Details)
// ============================================================================

export type GetMaterialCategoryResponse =
  | SuccessApiResponse<
      MaterialCategoryResponseData,
      "Material category retrieved successfully"
    >
  | ApiErrorResponse;

// ============================================================================
// API 4: PATCH /api/v1/material-categories/:id (Update)
// ============================================================================

// Send at least one field
export type UpdateMaterialCategoryRequestBody =
  Partial<CreateMaterialCategoryRequestBody>;

export type UpdateMaterialCategoryResponse =
  | SuccessApiResponse<
      MaterialCategoryResponseData,
      "Material category updated successfully"
    >
  | ApiErrorResponse;

// ============================================================================
// API 5: DELETE /api/v1/material-categories/:id (Delete)
// ============================================================================
export type DeleteMaterialCategoryResponse =
  | SuccessApiResponse<null, "Material category deleted successfully">
  | ApiErrorResponse;

// Types for the Supplier API (/api/v1/suppliers), for the frontend only. This
// file has no imports and describes JSON values only, so copy it into the
// frontend project as it is. No backend code imports it. The guide is
// docs/api-integration-guides/supplierApiIntegrationGuide.md.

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
// and a category that was not found.
export type ApiErrorResponse = {
  status: "fail" | "error";
  message: string;
  data: ValidationErrorData | MissingCategoriesErrorData | null;
};

// data of a 400 "Validation failed". field is the name of the invalid value
// (e.g. "name"), or "" for an error about the whole body or query (e.g. an
// unknown field, or an empty update)
export interface ValidationErrorData {
  errors: { field: string; message: string }[];
}

// data of the 404 for categories that do not exist
export interface MissingCategoriesErrorData {
  categoryIds: string[];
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

export type SupplierStatus = "active" | "inactive";

export interface SupplierCategory {
  _id: string;
  title: string;
  description: string | null;
  status: "active" | "inactive";
  createdAt: string;
  updatedAt: string;
}

export interface Supplier {
  _id: string;
  // Unique, ignoring capitals
  name: string;
  contactName: string | null;
  phone: string | null;
  email: string | null;
  fullAddress: string | null;
  vatNumber: string | null;
  categoryDetails: SupplierCategory[];
  paymentTermDays: number | null;
  description: string | null;
  status: SupplierStatus;
  // ISO 8601 date-time strings
  createdAt: string;
  updatedAt: string;
}

export interface SupplierResponseData {
  supplier: Supplier;
}

// ============================================================================
// API 1: POST /api/v1/suppliers (Create)
// ============================================================================

export interface CreateSupplierRequestBody {
  name: string;
  contactName?: string | null;
  phone?: string | null;
  email?: string | null;
  fullAddress?: string | null;
  vatNumber?: string | null;
  // At least one, without duplicates
  categoryIds: string[];
  // Whole days, 0 to 365
  paymentTermDays?: number | null;
  description?: string | null;
  // Default "active"
  status?: SupplierStatus;
}

export type CreateSupplierResponse =
  | SuccessApiResponse<SupplierResponseData, "Supplier created successfully">
  | ApiErrorResponse;

// ============================================================================
// API 2: GET /api/v1/suppliers (List)
// ============================================================================

export interface GetSuppliersQueryParams {
  search?: string;
  status?: SupplierStatus;
  categoryId?: string;
  sortBy?: "createdAt" | "name" | "status";
  page?: number;
  limit?: number;
  sortOrder?: "asc" | "desc";
}

export interface GetSuppliersResponseData {
  suppliers: Supplier[];
  pagination: Pagination;
}

export type GetSuppliersResponse =
  | SuccessApiResponse<
      GetSuppliersResponseData,
      "Suppliers retrieved successfully"
    >
  | ApiErrorResponse;

// ============================================================================
// API 3: GET /api/v1/suppliers/:id (Details)
// ============================================================================

export type GetSupplierResponse =
  | SuccessApiResponse<SupplierResponseData, "Supplier retrieved successfully">
  | ApiErrorResponse;

// ============================================================================
// API 4: PATCH /api/v1/suppliers/:id (Update)
// ============================================================================

// Send at least one field. categoryIds replaces the whole list
export type UpdateSupplierRequestBody = Partial<CreateSupplierRequestBody>;

export type UpdateSupplierResponse =
  | SuccessApiResponse<SupplierResponseData, "Supplier updated successfully">
  | ApiErrorResponse;

// ============================================================================
// API 5: DELETE /api/v1/suppliers/:id (Delete)
// ============================================================================
export type DeleteSupplierResponse =
  SuccessApiResponse<null, "Supplier deleted successfully"> | ApiErrorResponse;

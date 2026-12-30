// Types for the Stock Movement API (/api/v1/stock-movements), for the frontend
// only. This file has no imports and describes JSON values only, so copy it
// into the frontend project as it is. No backend code imports it. The guide is
// docs/api-integration-guides/stockMovementApiIntegrationGuide.md.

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
// (e.g. "type"), or "" for an error about the whole query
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

export type StockMovementType = "restock" | "used" | "correction";

export interface StockMovement {
  _id: string;
  vanDetails: {
    _id: string;
    name: string;
    registrationNumber: string;
  } | null;
  materialDetails: {
    _id: string;
    title: string;
    unit: "each" | "metre" | "kg" | "roll" | "pack" | "box";
    status: "active" | "inactive";
  } | null;
  type: StockMovementType;
  // The change: positive when material was added, negative when it was taken.
  // A "used" movement is positive when a visit's amount was lowered and the
  // material went back to the van
  quantity: number;
  // The count in the van after the change
  quantityAfter: number;
  // Set for usage only
  jobDetails: { _id: string; code: string; title: string } | null;
  // Set for usage only
  jobVisitDetails: {
    _id: string;
    code: string;
    title: string;
    visitDate: string;
  } | null;
  note: string | null;
  // The user who made the change
  createdByDetails: { _id: string; fullName: string; role: string } | null;
  // ISO 8601 date-time string
  createdAt: string;
}

export interface GetStockMovementsQueryParams {
  vanId?: string;
  materialId?: string;
  type?: StockMovementType;
  sortBy?: "createdAt";
  page?: number;
  limit?: number;
  sortOrder?: "asc" | "desc";
}

export interface GetStockMovementsResponseData {
  stockMovements: StockMovement[];
  pagination: Pagination;
}

// ============================================================================
// API 1: GET /api/v1/stock-movements (List)
// ============================================================================

export type GetStockMovementsResponse =
  | SuccessApiResponse<
      GetStockMovementsResponseData,
      "Stock movements retrieved successfully"
    >
  | ApiErrorResponse;

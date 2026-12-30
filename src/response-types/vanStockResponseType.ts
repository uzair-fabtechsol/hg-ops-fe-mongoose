// Types for the Van Stock API (/api/v1/van-stocks), for the frontend only. This
// file has no imports and describes JSON values only, so copy it into the
// frontend project as it is. No backend code imports it. The guide is
// docs/api-integration-guides/vanStockApiIntegrationGuide.md.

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
// (e.g. "quantity"), or "" for an error about the whole body or query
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

export interface VanStockVan {
  _id: string;
  name: string;
  registrationNumber: string;
}

export interface VanStockMaterial {
  _id: string;
  title: string;
  unit: "each" | "metre" | "kg" | "roll" | "pack" | "box";
  status: "active" | "inactive";
}

export interface VanStock {
  _id: string;
  vanDetails: VanStockVan | null;
  materialDetails: VanStockMaterial | null;
  // In the material's unit, up to 3 decimal places. It can be negative
  quantity: number;
  // ISO 8601 date-time strings
  createdAt: string;
  updatedAt: string;
}

export interface VanStockResponseData {
  vanStock: VanStock;
}

export interface GetVanStocksQueryParams {
  // Part of the material's title
  search?: string;
  vanId?: string;
  materialId?: string;
  sortBy?: "createdAt" | "updatedAt" | "quantity";
  page?: number;
  limit?: number;
  sortOrder?: "asc" | "desc";
}

export interface GetVanStocksResponseData {
  vanStocks: VanStock[];
  pagination: Pagination;
}

export interface RestockVanRequestBody {
  vanId: string;
  materialId: string;
  // How much was added, above 0
  quantity: number;
  note?: string | null;
}

export interface CorrectVanStockRequestBody {
  vanId: string;
  materialId: string;
  // The number counted in the van, 0 or more
  quantity: number;
  note: string;
}

// ============================================================================
// API 1: GET /api/v1/van-stocks (List)
// ============================================================================

export type GetVanStocksResponse =
  | SuccessApiResponse<
      GetVanStocksResponseData,
      "Van stock retrieved successfully"
    >
  | ApiErrorResponse;

// ============================================================================
// API 2: POST /api/v1/van-stocks/restock (Restock)
// ============================================================================

export type RestockVanResponse =
  | SuccessApiResponse<VanStockResponseData, "Van restocked successfully">
  | ApiErrorResponse;

// ============================================================================
// API 3: POST /api/v1/van-stocks/correct (Correct the count)
// ============================================================================

export type CorrectVanStockResponse =
  | SuccessApiResponse<VanStockResponseData, "Van stock corrected successfully">
  | ApiErrorResponse;

// ============================================================================
// API 4: POST /api/v1/van-stocks/use (Record or change material used on a visit)
// ============================================================================

export interface UseVanStockRequestBody {
  // The van of the visit's gang
  vanId: string;
  // An ongoing visit
  jobVisitId: string;
  // The whole list as it should now be, at most 100, each listed once. A
  // material left out is removed; an empty list removes all of them
  materials: { materialId: string; amountUsed: number }[];
  note?: string | null;
}

// The stock of the materials in the request and of those removed by it
export interface UseVanStockResponseData {
  vanStocks: VanStock[];
}

export type UseVanStockResponse =
  | SuccessApiResponse<
      UseVanStockResponseData,
      "Material usage recorded successfully"
    >
  | ApiErrorResponse;

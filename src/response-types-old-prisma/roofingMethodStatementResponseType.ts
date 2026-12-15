// This file is intentionally framework-independent. Copy it directly into a
// frontend project; it has no backend imports and represents JSON values only.

export type ApiErrorResponse = {
  status: "fail" | "error";
  message: string;
  data: unknown;
};

export interface RoofingMethodStatement {
  id: string;
  stepOrder: number;
  title: string;
  description: string | null;
  status: "active" | "inactive";
  createdAt: string;
  updatedAt: string;
}

export interface CreateRoofingMethodStatementRequestBody {
  stepOrder: number;
  title: string;
  description?: string;
  status?: "active" | "inactive";
}

export interface UpdateRoofingMethodStatementRequestBody {
  stepOrder?: number;
  title?: string;
  // null clears the description
  description?: string | null;
  status?: "active" | "inactive";
}

export interface Pagination {
  page: number;
  limit: number;
  totalDocuments: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface GetRoofingMethodStatementsQuery {
  search?: string;
  status?: "active" | "inactive";
  page?: number;
  limit?: number;
  sortBy?: "stepOrder" | "createdAt" | "title";
  sortOrder?: "asc" | "desc";
}

export interface RoofingMethodStatementResponseData {
  roofingMethodStatement: RoofingMethodStatement;
}

export interface GetRoofingMethodStatementsResponseData {
  roofingMethodStatements: RoofingMethodStatement[];
  pagination: Pagination;
}

export type CreateRoofingMethodStatementResponse =
  | {
      status: "success";
      message: "Roofing method statement created successfully";
      data: RoofingMethodStatementResponseData;
    }
  | ApiErrorResponse;

export type GetRoofingMethodStatementsResponse =
  | {
      status: "success";
      message: "Roofing method statements retrieved successfully";
      data: GetRoofingMethodStatementsResponseData;
    }
  | ApiErrorResponse;

export type UpdateRoofingMethodStatementResponse =
  | {
      status: "success";
      message: "Roofing method statement updated successfully";
      data: RoofingMethodStatementResponseData;
    }
  | ApiErrorResponse;

export type DeleteRoofingMethodStatementResponse =
  | {
      status: "success";
      message: "Roofing method statement deleted successfully";
      data: null;
    }
  | ApiErrorResponse;

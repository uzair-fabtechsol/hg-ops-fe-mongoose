// This file is intentionally framework-independent. Copy it directly into a
// frontend project; it has no backend imports and represents JSON values only.

export type ApiErrorResponse = {
  status: "fail" | "error";
  message: string;
  data: unknown;
};

export type ScaffoldingMethodStatementActivityType =
  "erection" | "alteration" | "dismantling";

export interface ScaffoldingMethodStatement {
  id: string;
  activityType: ScaffoldingMethodStatementActivityType;
  stepOrder: number;
  title: string;
  description: string | null;
  status: "active" | "inactive";
  createdAt: string;
  updatedAt: string;
}

export interface CreateScaffoldingMethodStatementRequestBody {
  activityType: ScaffoldingMethodStatementActivityType;
  stepOrder: number;
  title: string;
  description?: string;
  status?: "active" | "inactive";
}

export interface UpdateScaffoldingMethodStatementRequestBody {
  activityType?: ScaffoldingMethodStatementActivityType;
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

export interface GetScaffoldingMethodStatementsQuery {
  search?: string;
  activityType?: ScaffoldingMethodStatementActivityType;
  status?: "active" | "inactive";
  page?: number;
  limit?: number;
  sortBy?: "stepOrder" | "createdAt" | "title";
  sortOrder?: "asc" | "desc";
}

export interface ScaffoldingMethodStatementResponseData {
  scaffoldingMethodStatement: ScaffoldingMethodStatement;
}

export interface GetScaffoldingMethodStatementsResponseData {
  scaffoldingMethodStatements: ScaffoldingMethodStatement[];
  pagination: Pagination;
}

export type CreateScaffoldingMethodStatementResponse =
  | {
      status: "success";
      message: "Scaffolding method statement created successfully";
      data: ScaffoldingMethodStatementResponseData;
    }
  | ApiErrorResponse;

export type GetScaffoldingMethodStatementsResponse =
  | {
      status: "success";
      message: "Scaffolding method statements retrieved successfully";
      data: GetScaffoldingMethodStatementsResponseData;
    }
  | ApiErrorResponse;

export type UpdateScaffoldingMethodStatementResponse =
  | {
      status: "success";
      message: "Scaffolding method statement updated successfully";
      data: ScaffoldingMethodStatementResponseData;
    }
  | ApiErrorResponse;

export type DeleteScaffoldingMethodStatementResponse =
  | {
      status: "success";
      message: "Scaffolding method statement deleted successfully";
      data: null;
    }
  | ApiErrorResponse;

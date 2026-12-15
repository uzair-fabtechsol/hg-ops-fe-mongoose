// This file is intentionally framework-independent. Copy it directly into a
// frontend project; it has no backend imports and represents JSON values only.

export type ApiErrorResponse = {
  status: "fail" | "error";
  message: string;
  data: unknown;
};

export interface VariationRule {
  id: string;
  title: string;
  description: string;
  status: "active" | "inactive";
  createdAt: string;
  updatedAt: string;
}

export interface CreateVariationRuleRequestBody {
  title: string;
  description: string;
  status?: "active" | "inactive";
}

export interface UpdateVariationRuleRequestBody {
  title?: string;
  description?: string;
  status?: "active" | "inactive";
}

export interface UpdateVariationRuleStatusRequestBody {
  status: "active" | "inactive";
}

export interface CreateVariationRuleResponseData {
  variationRule: VariationRule;
}

export interface UpdateVariationRuleResponseData {
  variationRule: VariationRule;
}

export interface UpdateVariationRuleStatusResponseData {
  variationRule: VariationRule;
}

export interface Pagination {
  page: number;
  limit: number;
  totalDocuments: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface GetVariationRulesQuery {
  search?: string;
  status?: "active" | "inactive";
  page?: number;
  limit?: number;
  sortBy?: "createdAt" | "title";
  sortOrder?: "asc" | "desc";
}

export interface GetVariationRulesResponseData {
  variationRules: VariationRule[];
  pagination: Pagination;
}

export type CreateVariationRuleResponse =
  | {
      status: "success";
      message: "Variation rule created successfully";
      data: CreateVariationRuleResponseData;
    }
  | ApiErrorResponse;

export type UpdateVariationRuleResponse =
  | {
      status: "success";
      message: "Variation rule updated successfully";
      data: UpdateVariationRuleResponseData;
    }
  | ApiErrorResponse;

export type GetVariationRulesResponse =
  | {
      status: "success";
      message: "Variation rules retrieved successfully";
      data: GetVariationRulesResponseData;
    }
  | ApiErrorResponse;

export type DeleteVariationRuleResponse =
  | {
      status: "success";
      message: "Variation rule deleted successfully";
      data: null;
    }
  | ApiErrorResponse;

export type UpdateVariationRuleStatusResponse =
  | {
      status: "success";
      message: "Variation rule status updated successfully";
      data: UpdateVariationRuleStatusResponseData;
    }
  | ApiErrorResponse;

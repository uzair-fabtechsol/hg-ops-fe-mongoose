// This file is intentionally framework-independent. Copy it directly into a
// frontend project; it has no backend imports and represents JSON values only.

export type ApiErrorResponse = {
  status: "fail" | "error";
  message: string;
  data: unknown;
};

export interface PriorityRule {
  id: string;
  title: string;
  description: string;
  targetDays: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreatePriorityRuleRequestBody {
  title: string;
  description: string;
  targetDays: number;
}

export interface CreatePriorityRuleResponseData {
  priorityRule: PriorityRule;
}

export interface Pagination {
  page: number;
  limit: number;
  totalDocuments: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface GetPriorityRulesQuery {
  search?: string;
  targetDays?: number;
  page?: number;
  limit?: number;
  sortBy?: "createdAt" | "title" | "targetDays";
  sortOrder?: "asc" | "desc";
}

export interface GetPriorityRulesResponseData {
  priorityRules: PriorityRule[];
  pagination: Pagination;
}

export interface GetPriorityRuleDetailsResponseData {
  priorityRule: PriorityRule;
}

// Send at least one field
export type UpdatePriorityRuleRequestBody =
  Partial<CreatePriorityRuleRequestBody>;

export interface UpdatePriorityRuleResponseData {
  priorityRule: PriorityRule;
}

export type UpdatePriorityRuleResponse =
  | {
      status: "success";
      message: "Priority rule updated successfully";
      data: UpdatePriorityRuleResponseData;
    }
  | ApiErrorResponse;

// `data` of the 400 "cannot be deleted" error
export interface DeletePriorityRuleBlockedErrorData {
  jobs: number;
}

export type DeletePriorityRuleResponse =
  | {
      status: "success";
      message: "Priority rule deleted successfully";
      data: null;
    }
  | ApiErrorResponse;

export type CreatePriorityRuleResponse =
  | {
      status: "success";
      message: "Priority rule created successfully";
      data: CreatePriorityRuleResponseData;
    }
  | ApiErrorResponse;

export type GetPriorityRulesResponse =
  | {
      status: "success";
      message: "Priority rules retrieved successfully";
      data: GetPriorityRulesResponseData;
    }
  | ApiErrorResponse;

export type GetPriorityRuleDetailsResponse =
  | {
      status: "success";
      message: "Priority rule retrieved successfully";
      data: GetPriorityRuleDetailsResponseData;
    }
  | ApiErrorResponse;

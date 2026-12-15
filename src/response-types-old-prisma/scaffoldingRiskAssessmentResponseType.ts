// This file is intentionally framework-independent. Copy it directly into a
// frontend project; it has no backend imports and represents JSON values only.

export type ApiErrorResponse = {
  status: "fail" | "error";
  message: string;
  data: unknown;
};

export type ScaffoldingActivityType = "erection" | "alteration" | "dismantling";

export interface ScaffoldingRiskAssessment {
  id: string;
  activityTypes: ScaffoldingActivityType[];
  hazardTitle: string;
  questionText: string;
  helpText: string | null;
  isCritical: boolean;
  isPhotoRequired: boolean;
  status: "active" | "inactive";
  createdAt: string;
  updatedAt: string;
}

export interface CreateScaffoldingRiskAssessmentRequestBody {
  activityTypes: ScaffoldingActivityType[];
  hazardTitle: string;
  questionText: string;
  helpText?: string;
  isCritical?: boolean;
  isPhotoRequired?: boolean;
  status?: "active" | "inactive";
}

export interface UpdateScaffoldingRiskAssessmentRequestBody {
  // Replaces the whole list
  activityTypes?: ScaffoldingActivityType[];
  hazardTitle?: string;
  questionText?: string;
  // null clears the help text
  helpText?: string | null;
  isCritical?: boolean;
  isPhotoRequired?: boolean;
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

export interface GetScaffoldingRiskAssessmentsQuery {
  search?: string;
  activityType?: ScaffoldingActivityType;
  status?: "active" | "inactive";
  page?: number;
  limit?: number;
  sortBy?: "createdAt" | "hazardTitle" | "questionText";
  sortOrder?: "asc" | "desc";
}

export interface ScaffoldingRiskAssessmentResponseData {
  scaffoldingRiskAssessment: ScaffoldingRiskAssessment;
}

export interface GetScaffoldingRiskAssessmentsResponseData {
  scaffoldingRiskAssessments: ScaffoldingRiskAssessment[];
  pagination: Pagination;
}

export type CreateScaffoldingRiskAssessmentResponse =
  | {
      status: "success";
      message: "Scaffolding risk assessment created successfully";
      data: ScaffoldingRiskAssessmentResponseData;
    }
  | ApiErrorResponse;

export type GetScaffoldingRiskAssessmentsResponse =
  | {
      status: "success";
      message: "Scaffolding risk assessments retrieved successfully";
      data: GetScaffoldingRiskAssessmentsResponseData;
    }
  | ApiErrorResponse;

export type UpdateScaffoldingRiskAssessmentResponse =
  | {
      status: "success";
      message: "Scaffolding risk assessment updated successfully";
      data: ScaffoldingRiskAssessmentResponseData;
    }
  | ApiErrorResponse;

export type DeleteScaffoldingRiskAssessmentResponse =
  | {
      status: "success";
      message: "Scaffolding risk assessment deleted successfully";
      data: null;
    }
  | ApiErrorResponse;

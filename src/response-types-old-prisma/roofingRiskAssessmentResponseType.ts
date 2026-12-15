// This file is intentionally framework-independent. Copy it directly into a
// frontend project; it has no backend imports and represents JSON values only.

export type ApiErrorResponse = {
  status: "fail" | "error";
  message: string;
  data: unknown;
};

export interface RoofingRiskAssessment {
  id: string;
  hazardTitle: string;
  questionText: string;
  helpText: string | null;
  isCritical: boolean;
  isPhotoRequired: boolean;
  status: "active" | "inactive";
  createdAt: string;
  updatedAt: string;
}

export interface CreateRoofingRiskAssessmentRequestBody {
  hazardTitle: string;
  questionText: string;
  helpText?: string;
  isCritical?: boolean;
  isPhotoRequired?: boolean;
  status?: "active" | "inactive";
}

export interface UpdateRoofingRiskAssessmentRequestBody {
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

export interface GetRoofingRiskAssessmentsQuery {
  search?: string;
  status?: "active" | "inactive";
  page?: number;
  limit?: number;
  sortBy?: "createdAt" | "hazardTitle" | "questionText";
  sortOrder?: "asc" | "desc";
}

export interface RoofingRiskAssessmentResponseData {
  roofingRiskAssessment: RoofingRiskAssessment;
}

export interface GetRoofingRiskAssessmentsResponseData {
  roofingRiskAssessments: RoofingRiskAssessment[];
  pagination: Pagination;
}

export type CreateRoofingRiskAssessmentResponse =
  | {
      status: "success";
      message: "Roofing risk assessment created successfully";
      data: RoofingRiskAssessmentResponseData;
    }
  | ApiErrorResponse;

export type GetRoofingRiskAssessmentsResponse =
  | {
      status: "success";
      message: "Roofing risk assessments retrieved successfully";
      data: GetRoofingRiskAssessmentsResponseData;
    }
  | ApiErrorResponse;

export type UpdateRoofingRiskAssessmentResponse =
  | {
      status: "success";
      message: "Roofing risk assessment updated successfully";
      data: RoofingRiskAssessmentResponseData;
    }
  | ApiErrorResponse;

export type DeleteRoofingRiskAssessmentResponse =
  | {
      status: "success";
      message: "Roofing risk assessment deleted successfully";
      data: null;
    }
  | ApiErrorResponse;

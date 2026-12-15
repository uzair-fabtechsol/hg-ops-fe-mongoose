// IMPORTS
import { axiosClient } from "@/lib/axios";
import type {
  CreateScaffoldingRiskAssessmentRequestBody,
  CreateScaffoldingRiskAssessmentResponse,
  DeleteScaffoldingRiskAssessmentResponse,
  GetScaffoldingRiskAssessmentsQueryParams,
  GetScaffoldingRiskAssessmentsResponse,
  UpdateScaffoldingRiskAssessmentRequestBody,
  UpdateScaffoldingRiskAssessmentResponse,
} from "@/response-types/scaffoldingRiskAssessmentResponseType";

// TYPES
// Axios throws on an error status, so a request that returns always has the success shape
type Success<Response> = Extract<Response, { status: "success" }>;

// A change to one scaffolding risk assessment: which one, and what to send
type ScaffoldingRiskAssessmentUpdate = {
  scaffoldingRiskAssessmentId: string;
  body: UpdateScaffoldingRiskAssessmentRequestBody;
};

// NOTE: POST /scaffolding-risk-assessments
// FUNCTION
export const createScaffoldingRiskAssessment = async (
  body: CreateScaffoldingRiskAssessmentRequestBody,
) => {
  const response = await axiosClient.post<
    Success<CreateScaffoldingRiskAssessmentResponse>
  >("/scaffolding-risk-assessments", body);

  return response.data;
};

// NOTE: GET /scaffolding-risk-assessments. Axios leaves out the query values that are undefined.
// FUNCTION
export const getScaffoldingRiskAssessments = async (
  query: GetScaffoldingRiskAssessmentsQueryParams,
) => {
  const response = await axiosClient.get<
    Success<GetScaffoldingRiskAssessmentsResponse>
  >("/scaffolding-risk-assessments", { params: query });

  return response.data;
};

// NOTE: PATCH /scaffolding-risk-assessments/:id. The body needs at least one field.
// FUNCTION
export const updateScaffoldingRiskAssessment = async ({
  scaffoldingRiskAssessmentId,
  body,
}: ScaffoldingRiskAssessmentUpdate) => {
  const response = await axiosClient.patch<
    Success<UpdateScaffoldingRiskAssessmentResponse>
  >(`/scaffolding-risk-assessments/${scaffoldingRiskAssessmentId}`, body);

  return response.data;
};

// NOTE: DELETE /scaffolding-risk-assessments/:id
// FUNCTION
export const deleteScaffoldingRiskAssessment = async (
  scaffoldingRiskAssessmentId: string,
) => {
  const response = await axiosClient.delete<
    Success<DeleteScaffoldingRiskAssessmentResponse>
  >(`/scaffolding-risk-assessments/${scaffoldingRiskAssessmentId}`);

  return response.data;
};

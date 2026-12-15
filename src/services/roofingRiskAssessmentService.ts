// IMPORTS
import { axiosClient } from "@/lib/axios";
import type {
  CreateRoofingRiskAssessmentRequestBody,
  CreateRoofingRiskAssessmentResponse,
  DeleteRoofingRiskAssessmentResponse,
  GetRoofingRiskAssessmentsQueryParams,
  GetRoofingRiskAssessmentsResponse,
  UpdateRoofingRiskAssessmentRequestBody,
  UpdateRoofingRiskAssessmentResponse,
} from "@/response-types/roofingRiskAssessmentResponseType";

// TYPES
// Axios throws on an error status, so a request that returns always has the success shape
type Success<Response> = Extract<Response, { status: "success" }>;

// A change to one roofing risk assessment: which one, and what to send
type RoofingRiskAssessmentUpdate = {
  roofingRiskAssessmentId: string;
  body: UpdateRoofingRiskAssessmentRequestBody;
};

// NOTE: POST /roofing-risk-assessments
// FUNCTION
export const createRoofingRiskAssessment = async (
  body: CreateRoofingRiskAssessmentRequestBody,
) => {
  const response = await axiosClient.post<
    Success<CreateRoofingRiskAssessmentResponse>
  >("/roofing-risk-assessments", body);

  return response.data;
};

// NOTE: GET /roofing-risk-assessments. Axios leaves out the query values that are undefined.
// FUNCTION
export const getRoofingRiskAssessments = async (
  query: GetRoofingRiskAssessmentsQueryParams,
) => {
  const response = await axiosClient.get<
    Success<GetRoofingRiskAssessmentsResponse>
  >("/roofing-risk-assessments", { params: query });

  return response.data;
};

// NOTE: PATCH /roofing-risk-assessments/:id. The body needs at least one field.
// FUNCTION
export const updateRoofingRiskAssessment = async ({
  roofingRiskAssessmentId,
  body,
}: RoofingRiskAssessmentUpdate) => {
  const response = await axiosClient.patch<
    Success<UpdateRoofingRiskAssessmentResponse>
  >(`/roofing-risk-assessments/${roofingRiskAssessmentId}`, body);

  return response.data;
};

// NOTE: DELETE /roofing-risk-assessments/:id
// FUNCTION
export const deleteRoofingRiskAssessment = async (
  roofingRiskAssessmentId: string,
) => {
  const response = await axiosClient.delete<
    Success<DeleteRoofingRiskAssessmentResponse>
  >(`/roofing-risk-assessments/${roofingRiskAssessmentId}`);

  return response.data;
};

// IMPORTS
import { axiosClient } from "@/lib/axios";
import type {
  CreatePriorityRuleRequestBody,
  CreatePriorityRuleResponse,
  DeletePriorityRuleResponse,
  GetPriorityRuleDetailsResponse,
  GetPriorityRulesQueryParams,
  GetPriorityRulesResponse,
  UpdatePriorityRuleRequestBody,
  UpdatePriorityRuleResponse,
} from "@/response-types/priorityRuleResponseType";

// TYPES
// Axios throws on an error status, so a request that returns always has the success shape
type Success<Response> = Extract<Response, { status: "success" }>;

// NOTE: POST /priority-rules
// FUNCTION
export const createPriorityRule = async (
  body: CreatePriorityRuleRequestBody,
) => {
  const response = await axiosClient.post<Success<CreatePriorityRuleResponse>>(
    "/priority-rules",
    body,
  );

  return response.data;
};

// NOTE: GET /priority-rules. Axios leaves out the query values that are undefined.
// FUNCTION
export const getPriorityRules = async (query: GetPriorityRulesQueryParams) => {
  const response = await axiosClient.get<Success<GetPriorityRulesResponse>>(
    "/priority-rules",
    { params: query },
  );

  return response.data;
};

// NOTE: GET /priority-rules/:id
// FUNCTION
export const getPriorityRuleDetails = async (priorityRuleId: string) => {
  const response = await axiosClient.get<
    Success<GetPriorityRuleDetailsResponse>
  >(`/priority-rules/${priorityRuleId}`);

  return response.data;
};

// NOTE: PATCH /priority-rules/:id
// FUNCTION
export const updatePriorityRule = async ({
  priorityRuleId,
  body,
}: {
  priorityRuleId: string;
  body: UpdatePriorityRuleRequestBody;
}) => {
  const response = await axiosClient.patch<Success<UpdatePriorityRuleResponse>>(
    `/priority-rules/${priorityRuleId}`,
    body,
  );

  return response.data;
};

// NOTE: DELETE /priority-rules/:id
// FUNCTION
export const deletePriorityRule = async (priorityRuleId: string) => {
  const response = await axiosClient.delete<
    Success<DeletePriorityRuleResponse>
  >(`/priority-rules/${priorityRuleId}`);

  return response.data;
};

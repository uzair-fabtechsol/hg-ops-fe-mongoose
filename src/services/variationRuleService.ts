// IMPORTS
import { axiosClient } from "@/lib/axios";
import type {
  CreateVariationRuleRequestBody,
  CreateVariationRuleResponse,
  DeleteVariationRuleResponse,
  GetVariationRulesQueryParams,
  GetVariationRulesResponse,
  UpdateVariationRuleRequestBody,
  UpdateVariationRuleResponse,
  UpdateVariationRuleStatusRequestBody,
  UpdateVariationRuleStatusResponse,
} from "@/response-types/variationRuleResponseType";

// TYPES
// Axios throws on an error status, so a request that returns always has the success shape
type Success<Response> = Extract<Response, { status: "success" }>;

// A change to one variation rule: which rule, and what to send
type VariationRuleUpdate = {
  variationRuleId: string;
  body: UpdateVariationRuleRequestBody;
};

type VariationRuleStatusUpdate = {
  variationRuleId: string;
  body: UpdateVariationRuleStatusRequestBody;
};

// NOTE: POST /variation-rules
// FUNCTION
export const createVariationRule = async (
  body: CreateVariationRuleRequestBody,
) => {
  const response = await axiosClient.post<Success<CreateVariationRuleResponse>>(
    "/variation-rules",
    body,
  );

  return response.data;
};

// NOTE: GET /variation-rules. Axios leaves out the query values that are undefined.
// FUNCTION
export const getVariationRules = async (
  query: GetVariationRulesQueryParams,
) => {
  const response = await axiosClient.get<Success<GetVariationRulesResponse>>(
    "/variation-rules",
    { params: query },
  );

  return response.data;
};

// NOTE: PATCH /variation-rules/:id. The body needs at least one field.
// FUNCTION
export const updateVariationRule = async ({
  variationRuleId,
  body,
}: VariationRuleUpdate) => {
  const response = await axiosClient.patch<
    Success<UpdateVariationRuleResponse>
  >(`/variation-rules/${variationRuleId}`, body);

  return response.data;
};

// NOTE: PATCH /variation-rules/:id/status
// FUNCTION
export const updateVariationRuleStatus = async ({
  variationRuleId,
  body,
}: VariationRuleStatusUpdate) => {
  const response = await axiosClient.patch<
    Success<UpdateVariationRuleStatusResponse>
  >(`/variation-rules/${variationRuleId}/status`, body);

  return response.data;
};

// NOTE: DELETE /variation-rules/:id
// FUNCTION
export const deleteVariationRule = async (variationRuleId: string) => {
  const response = await axiosClient.delete<
    Success<DeleteVariationRuleResponse>
  >(`/variation-rules/${variationRuleId}`);

  return response.data;
};

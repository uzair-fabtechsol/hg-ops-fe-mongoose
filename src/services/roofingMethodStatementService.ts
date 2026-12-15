// IMPORTS
import { axiosClient } from "@/lib/axios";
import type {
  CreateRoofingMethodStatementRequestBody,
  CreateRoofingMethodStatementResponse,
  DeleteRoofingMethodStatementResponse,
  GetRoofingMethodStatementsQueryParams,
  GetRoofingMethodStatementsResponse,
  UpdateRoofingMethodStatementRequestBody,
  UpdateRoofingMethodStatementResponse,
} from "@/response-types/roofingMethodStatementResponseType";

// TYPES
// Axios throws on an error status, so a request that returns always has the success shape
type Success<Response> = Extract<Response, { status: "success" }>;

// A change to one roofing method statement: which one, and what to send
type RoofingMethodStatementUpdate = {
  roofingMethodStatementId: string;
  body: UpdateRoofingMethodStatementRequestBody;
};

// NOTE: POST /roofing-method-statements
// FUNCTION
export const createRoofingMethodStatement = async (
  body: CreateRoofingMethodStatementRequestBody,
) => {
  const response = await axiosClient.post<
    Success<CreateRoofingMethodStatementResponse>
  >("/roofing-method-statements", body);

  return response.data;
};

// NOTE: GET /roofing-method-statements. Axios leaves out the query values that are undefined.
// FUNCTION
export const getRoofingMethodStatements = async (
  query: GetRoofingMethodStatementsQueryParams,
) => {
  const response = await axiosClient.get<
    Success<GetRoofingMethodStatementsResponse>
  >("/roofing-method-statements", { params: query });

  return response.data;
};

// NOTE: PATCH /roofing-method-statements/:id. The body needs at least one field.
// FUNCTION
export const updateRoofingMethodStatement = async ({
  roofingMethodStatementId,
  body,
}: RoofingMethodStatementUpdate) => {
  const response = await axiosClient.patch<
    Success<UpdateRoofingMethodStatementResponse>
  >(`/roofing-method-statements/${roofingMethodStatementId}`, body);

  return response.data;
};

// NOTE: DELETE /roofing-method-statements/:id
// FUNCTION
export const deleteRoofingMethodStatement = async (
  roofingMethodStatementId: string,
) => {
  const response = await axiosClient.delete<
    Success<DeleteRoofingMethodStatementResponse>
  >(`/roofing-method-statements/${roofingMethodStatementId}`);

  return response.data;
};

// IMPORTS
import { axiosClient } from "@/lib/axios";
import type {
  CreateScaffoldingMethodStatementRequestBody,
  CreateScaffoldingMethodStatementResponse,
  DeleteScaffoldingMethodStatementResponse,
  GetScaffoldingMethodStatementsQueryParams,
  GetScaffoldingMethodStatementsResponse,
  UpdateScaffoldingMethodStatementRequestBody,
  UpdateScaffoldingMethodStatementResponse,
} from "@/response-types/scaffoldingMethodStatementResponseType";

// TYPES
// Axios throws on an error status, so a request that returns always has the success shape
type Success<Response> = Extract<Response, { status: "success" }>;

// A change to one scaffolding method statement: which one, and what to send
type ScaffoldingMethodStatementUpdate = {
  scaffoldingMethodStatementId: string;
  body: UpdateScaffoldingMethodStatementRequestBody;
};

// NOTE: POST /scaffolding-method-statements
// FUNCTION
export const createScaffoldingMethodStatement = async (
  body: CreateScaffoldingMethodStatementRequestBody,
) => {
  const response = await axiosClient.post<
    Success<CreateScaffoldingMethodStatementResponse>
  >("/scaffolding-method-statements", body);

  return response.data;
};

// NOTE: GET /scaffolding-method-statements. Axios leaves out the query values that are undefined.
// FUNCTION
export const getScaffoldingMethodStatements = async (
  query: GetScaffoldingMethodStatementsQueryParams,
) => {
  const response = await axiosClient.get<
    Success<GetScaffoldingMethodStatementsResponse>
  >("/scaffolding-method-statements", { params: query });

  return response.data;
};

// NOTE: PATCH /scaffolding-method-statements/:id. The body needs at least one field.
// FUNCTION
export const updateScaffoldingMethodStatement = async ({
  scaffoldingMethodStatementId,
  body,
}: ScaffoldingMethodStatementUpdate) => {
  const response = await axiosClient.patch<
    Success<UpdateScaffoldingMethodStatementResponse>
  >(`/scaffolding-method-statements/${scaffoldingMethodStatementId}`, body);

  return response.data;
};

// NOTE: DELETE /scaffolding-method-statements/:id
// FUNCTION
export const deleteScaffoldingMethodStatement = async (
  scaffoldingMethodStatementId: string,
) => {
  const response = await axiosClient.delete<
    Success<DeleteScaffoldingMethodStatementResponse>
  >(`/scaffolding-method-statements/${scaffoldingMethodStatementId}`);

  return response.data;
};

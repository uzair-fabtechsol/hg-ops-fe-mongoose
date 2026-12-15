// IMPORTS
import { axiosClient } from "@/lib/axios";
import type {
  CreateSorLineRequestBody,
  CreateSorLineResponse,
  DeleteSorLineResponse,
  GetSorLinesQueryParams,
  GetSorLinesResponse,
  UpdateSorLineRequestBody,
  UpdateSorLineResponse,
} from "@/response-types/sorLineResponseType";

// TYPES
// Axios throws on an error status, so a request that returns always has the success shape
type Success<Response> = Extract<Response, { status: "success" }>;

// A change to one SOR line: which one, and what to send
type SorLineUpdate = {
  sorLineId: string;
  body: UpdateSorLineRequestBody;
};

// NOTE: POST /sor-lines
// FUNCTION
export const createSorLine = async (body: CreateSorLineRequestBody) => {
  const response = await axiosClient.post<Success<CreateSorLineResponse>>(
    "/sor-lines",
    body,
  );

  return response.data;
};

// NOTE: GET /sor-lines. Axios leaves out the query values that are undefined.
// FUNCTION
export const getSorLines = async (query: GetSorLinesQueryParams) => {
  const response = await axiosClient.get<Success<GetSorLinesResponse>>(
    "/sor-lines",
    { params: query },
  );

  return response.data;
};

// NOTE: PATCH /sor-lines/:id. The body needs at least one field.
// FUNCTION
export const updateSorLine = async ({ sorLineId, body }: SorLineUpdate) => {
  const response = await axiosClient.patch<Success<UpdateSorLineResponse>>(
    `/sor-lines/${sorLineId}`,
    body,
  );

  return response.data;
};

// NOTE: DELETE /sor-lines/:id
// FUNCTION
export const deleteSorLine = async (sorLineId: string) => {
  const response = await axiosClient.delete<Success<DeleteSorLineResponse>>(
    `/sor-lines/${sorLineId}`,
  );

  return response.data;
};

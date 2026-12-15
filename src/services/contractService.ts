// IMPORTS
import { axiosClient } from "@/lib/axios";
import type {
  CreateContractRequestBody,
  CreateContractResponse,
  DeleteContractResponse,
  GetContractDetailsResponse,
  GetContractsQueryParams,
  GetContractsResponse,
  UpdateContractRequestBody,
  UpdateContractResponse,
} from "@/response-types/contractResponseType";

// TYPES
// Axios throws on an error status, so a request that returns always has the success shape
type Success<Response> = Extract<Response, { status: "success" }>;

// NOTE: POST /contracts
// FUNCTION
export const createContract = async (body: CreateContractRequestBody) => {
  const response = await axiosClient.post<Success<CreateContractResponse>>(
    "/contracts",
    body,
  );

  return response.data;
};

// NOTE: GET /contracts. Axios leaves out the query values that are undefined.
// FUNCTION
export const getContracts = async (query: GetContractsQueryParams) => {
  const response = await axiosClient.get<Success<GetContractsResponse>>(
    "/contracts",
    { params: query },
  );

  return response.data;
};

// NOTE: GET /contracts/:id
// FUNCTION
export const getContractDetails = async (contractId: string) => {
  const response = await axiosClient.get<Success<GetContractDetailsResponse>>(
    `/contracts/${contractId}`,
  );

  return response.data;
};

// NOTE: PATCH /contracts/:id
// FUNCTION
export const updateContract = async ({
  contractId,
  body,
}: {
  contractId: string;
  body: UpdateContractRequestBody;
}) => {
  const response = await axiosClient.patch<Success<UpdateContractResponse>>(
    `/contracts/${contractId}`,
    body,
  );

  return response.data;
};

// NOTE: DELETE /contracts/:id
// FUNCTION
export const deleteContract = async (contractId: string) => {
  const response = await axiosClient.delete<Success<DeleteContractResponse>>(
    `/contracts/${contractId}`,
  );

  return response.data;
};

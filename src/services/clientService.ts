// IMPORTS
import { axiosClient } from "@/lib/axios";
import type {
  CreateClientRequestBody,
  CreateClientResponse,
  DeleteClientResponse,
  GetClientDetailsResponse,
  GetClientsQueryParams,
  GetClientsResponse,
  UpdateClientRequestBody,
  UpdateClientResponse,
  UpdateClientStatusRequestBody,
  UpdateClientStatusResponse,
} from "@/response-types/clientResponseType";

// TYPES
// Axios throws on an error status, so a request that returns always has the success shape
type Success<Response> = Extract<Response, { status: "success" }>;

// NOTE: POST /clients
// FUNCTION
export const createClient = async (body: CreateClientRequestBody) => {
  const response = await axiosClient.post<Success<CreateClientResponse>>(
    "/clients",
    body,
  );

  return response.data;
};

// NOTE: GET /clients. Axios leaves out the query values that are undefined.
// FUNCTION
export const getClients = async (query: GetClientsQueryParams) => {
  const response = await axiosClient.get<Success<GetClientsResponse>>(
    "/clients",
    { params: query },
  );

  return response.data;
};

// NOTE: PATCH /clients/:id/status
// FUNCTION
export const updateClientStatus = async ({
  clientId,
  body,
}: {
  clientId: string;
  body: UpdateClientStatusRequestBody;
}) => {
  const response = await axiosClient.patch<Success<UpdateClientStatusResponse>>(
    `/clients/${clientId}/status`,
    body,
  );

  return response.data;
};

// NOTE: PATCH /clients/:id
// FUNCTION
export const updateClient = async ({
  clientId,
  body,
}: {
  clientId: string;
  body: UpdateClientRequestBody;
}) => {
  const response = await axiosClient.patch<Success<UpdateClientResponse>>(
    `/clients/${clientId}`,
    body,
  );

  return response.data;
};

// NOTE: DELETE /clients/:id
// FUNCTION
export const deleteClient = async (clientId: string) => {
  const response = await axiosClient.delete<Success<DeleteClientResponse>>(
    `/clients/${clientId}`,
  );

  return response.data;
};

// NOTE: GET /clients/:id
// FUNCTION
export const getClientDetails = async (clientId: string) => {
  const response = await axiosClient.get<Success<GetClientDetailsResponse>>(
    `/clients/${clientId}`,
  );

  return response.data;
};

// IMPORTS
import { axiosClient } from "@/lib/axios";
import type {
  CreateVanRequestBody,
  CreateVanResponse,
  DeleteVanResponse,
  GetVanResponse,
  GetVansQueryParams,
  GetVansResponse,
  UpdateVanRequestBody,
  UpdateVanResponse,
} from "@/response-types/vanResponseType";

// TYPES
// Axios throws on an error status, so a request that returns always has the success shape
type Success<Response> = Extract<Response, { status: "success" }>;

// A change to one van: which one, and what to send
type VanUpdate = {
  vanId: string;
  body: UpdateVanRequestBody;
};

// NOTE: POST /vans
// FUNCTION
export const createVan = async (body: CreateVanRequestBody) => {
  const response = await axiosClient.post<Success<CreateVanResponse>>(
    "/vans",
    body,
  );

  return response.data;
};

// NOTE: GET /vans. Axios leaves out the query values that are undefined.
// FUNCTION
export const getVans = async (query: GetVansQueryParams) => {
  const response = await axiosClient.get<Success<GetVansResponse>>("/vans", {
    params: query,
  });

  return response.data;
};

// NOTE: GET /vans/:id
// FUNCTION
export const getVan = async (vanId: string) => {
  const response = await axiosClient.get<Success<GetVanResponse>>(
    `/vans/${vanId}`,
  );

  return response.data;
};

// NOTE: PATCH /vans/:id. The body needs at least one field.
// FUNCTION
export const updateVan = async ({ vanId, body }: VanUpdate) => {
  const response = await axiosClient.patch<Success<UpdateVanResponse>>(
    `/vans/${vanId}`,
    body,
  );

  return response.data;
};

// NOTE: DELETE /vans/:id
// FUNCTION
export const deleteVan = async (vanId: string) => {
  const response = await axiosClient.delete<Success<DeleteVanResponse>>(
    `/vans/${vanId}`,
  );

  return response.data;
};

// IMPORTS
import { axiosClient } from "@/lib/axios";
import type {
  CreateMaterialRequestBody,
  CreateMaterialResponse,
  DeleteMaterialResponse,
  GetMaterialResponse,
  GetMaterialsQueryParams,
  GetMaterialsResponse,
  UpdateMaterialRequestBody,
  UpdateMaterialResponse,
} from "@/response-types/materialResponseType";

// TYPES
// Axios throws on an error status, so a request that returns always has the success shape
type Success<Response> = Extract<Response, { status: "success" }>;

// A change to one material: which one, and what to send
type MaterialUpdate = {
  materialId: string;
  body: UpdateMaterialRequestBody;
};

// NOTE: POST /materials
// FUNCTION
export const createMaterial = async (body: CreateMaterialRequestBody) => {
  const response = await axiosClient.post<Success<CreateMaterialResponse>>(
    "/materials",
    body,
  );

  return response.data;
};

// NOTE: GET /materials. Axios leaves out the query values that are undefined.
// FUNCTION
export const getMaterials = async (query: GetMaterialsQueryParams) => {
  const response = await axiosClient.get<Success<GetMaterialsResponse>>(
    "/materials",
    { params: query },
  );

  return response.data;
};

// NOTE: GET /materials/:id
// FUNCTION
export const getMaterial = async (materialId: string) => {
  const response = await axiosClient.get<Success<GetMaterialResponse>>(
    `/materials/${materialId}`,
  );

  return response.data;
};

// NOTE: PATCH /materials/:id. The body needs at least one field.
// FUNCTION
export const updateMaterial = async ({ materialId, body }: MaterialUpdate) => {
  const response = await axiosClient.patch<Success<UpdateMaterialResponse>>(
    `/materials/${materialId}`,
    body,
  );

  return response.data;
};

// NOTE: DELETE /materials/:id
// FUNCTION
export const deleteMaterial = async (materialId: string) => {
  const response = await axiosClient.delete<Success<DeleteMaterialResponse>>(
    `/materials/${materialId}`,
  );

  return response.data;
};

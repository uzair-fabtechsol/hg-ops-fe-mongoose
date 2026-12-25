// IMPORTS
import { axiosClient } from "@/lib/axios";
import type {
  CreateMaterialCategoryRequestBody,
  CreateMaterialCategoryResponse,
  DeleteMaterialCategoryResponse,
  GetMaterialCategoriesQueryParams,
  GetMaterialCategoriesResponse,
  GetMaterialCategoryResponse,
  UpdateMaterialCategoryRequestBody,
  UpdateMaterialCategoryResponse,
} from "@/response-types/materialCategoryResponseType";

// TYPES
// Axios throws on an error status, so a request that returns always has the success shape
type Success<Response> = Extract<Response, { status: "success" }>;

// A change to one material category: which one, and what to send
type MaterialCategoryUpdate = {
  materialCategoryId: string;
  body: UpdateMaterialCategoryRequestBody;
};

// NOTE: POST /material-categories
// FUNCTION
export const createMaterialCategory = async (
  body: CreateMaterialCategoryRequestBody,
) => {
  const response = await axiosClient.post<
    Success<CreateMaterialCategoryResponse>
  >("/material-categories", body);

  return response.data;
};

// NOTE: GET /material-categories. Axios leaves out the query values that are undefined.
// FUNCTION
export const getMaterialCategories = async (
  query: GetMaterialCategoriesQueryParams,
) => {
  const response = await axiosClient.get<
    Success<GetMaterialCategoriesResponse>
  >("/material-categories", { params: query });

  return response.data;
};

// NOTE: GET /material-categories/:id
// FUNCTION
export const getMaterialCategory = async (materialCategoryId: string) => {
  const response = await axiosClient.get<Success<GetMaterialCategoryResponse>>(
    `/material-categories/${materialCategoryId}`,
  );

  return response.data;
};

// NOTE: PATCH /material-categories/:id. The body needs at least one field.
// FUNCTION
export const updateMaterialCategory = async ({
  materialCategoryId,
  body,
}: MaterialCategoryUpdate) => {
  const response = await axiosClient.patch<
    Success<UpdateMaterialCategoryResponse>
  >(`/material-categories/${materialCategoryId}`, body);

  return response.data;
};

// NOTE: DELETE /material-categories/:id
// FUNCTION
export const deleteMaterialCategory = async (materialCategoryId: string) => {
  const response = await axiosClient.delete<
    Success<DeleteMaterialCategoryResponse>
  >(`/material-categories/${materialCategoryId}`);

  return response.data;
};

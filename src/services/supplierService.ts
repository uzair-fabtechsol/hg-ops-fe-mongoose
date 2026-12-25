// IMPORTS
import { axiosClient } from "@/lib/axios";
import type {
  CreateSupplierRequestBody,
  CreateSupplierResponse,
  DeleteSupplierResponse,
  GetSupplierResponse,
  GetSuppliersQueryParams,
  GetSuppliersResponse,
  UpdateSupplierRequestBody,
  UpdateSupplierResponse,
} from "@/response-types/supplierResponseType";

// TYPES
// Axios throws on an error status, so a request that returns always has the success shape
type Success<Response> = Extract<Response, { status: "success" }>;

// A change to one supplier: which one, and what to send
type SupplierUpdate = {
  supplierId: string;
  body: UpdateSupplierRequestBody;
};

// NOTE: POST /suppliers
// FUNCTION
export const createSupplier = async (body: CreateSupplierRequestBody) => {
  const response = await axiosClient.post<Success<CreateSupplierResponse>>(
    "/suppliers",
    body,
  );

  return response.data;
};

// NOTE: GET /suppliers. Axios leaves out the query values that are undefined.
// FUNCTION
export const getSuppliers = async (query: GetSuppliersQueryParams) => {
  const response = await axiosClient.get<Success<GetSuppliersResponse>>(
    "/suppliers",
    { params: query },
  );

  return response.data;
};

// NOTE: GET /suppliers/:id
// FUNCTION
export const getSupplier = async (supplierId: string) => {
  const response = await axiosClient.get<Success<GetSupplierResponse>>(
    `/suppliers/${supplierId}`,
  );

  return response.data;
};

// NOTE: PATCH /suppliers/:id. The body needs at least one field.
// FUNCTION
export const updateSupplier = async ({ supplierId, body }: SupplierUpdate) => {
  const response = await axiosClient.patch<Success<UpdateSupplierResponse>>(
    `/suppliers/${supplierId}`,
    body,
  );

  return response.data;
};

// NOTE: DELETE /suppliers/:id
// FUNCTION
export const deleteSupplier = async (supplierId: string) => {
  const response = await axiosClient.delete<Success<DeleteSupplierResponse>>(
    `/suppliers/${supplierId}`,
  );

  return response.data;
};

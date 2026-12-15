// IMPORTS
import { axiosClient } from "@/lib/axios";
import type {
  CreateCompanyRequestBody,
  CreateCompanyResponse,
  DeleteCompanyResponse,
  GetCompaniesQueryParams,
  GetCompaniesResponse,
  GetCompanyDetailsResponse,
  UpdateCompanyRequestBody,
  UpdateCompanyResponse,
} from "@/response-types/companyResponseTypes";

// TYPES
// Axios throws on an error status, so a request that returns always has the success shape
type Success<Response> = Extract<Response, { status: "success" }>;

// A change to one company: which company, and what to send
type CompanyUpdate = {
  companyId: string;
  body: UpdateCompanyRequestBody;
};

// NOTE: POST /companies
// FUNCTION
export const createCompany = async (body: CreateCompanyRequestBody) => {
  const response = await axiosClient.post<Success<CreateCompanyResponse>>(
    "/companies",
    body,
  );

  return response.data;
};

// NOTE: GET /companies. Axios leaves out the query values that are undefined.
// FUNCTION
export const getCompanies = async (query: GetCompaniesQueryParams) => {
  const response = await axiosClient.get<Success<GetCompaniesResponse>>(
    "/companies",
    { params: query },
  );

  return response.data;
};

// NOTE: GET /companies/:id
// FUNCTION
export const getCompanyDetails = async (companyId: string) => {
  const response = await axiosClient.get<Success<GetCompanyDetailsResponse>>(
    `/companies/${companyId}`,
  );

  return response.data;
};

// NOTE: PATCH /companies/:id. The body needs at least one field.
// FUNCTION
export const updateCompany = async ({ companyId, body }: CompanyUpdate) => {
  const response = await axiosClient.patch<Success<UpdateCompanyResponse>>(
    `/companies/${companyId}`,
    body,
  );

  return response.data;
};

// NOTE: DELETE /companies/:id
// FUNCTION
export const deleteCompany = async (companyId: string) => {
  const response = await axiosClient.delete<Success<DeleteCompanyResponse>>(
    `/companies/${companyId}`,
  );

  return response.data;
};

// This file is intentionally framework-independent. Copy it directly into a
// frontend project; it has no backend imports and represents JSON values only.

export type ApiStatus = "success" | "fail" | "error";

export interface ApiResponse<TData> {
  status: ApiStatus;
  message: string;
  data: TData;
}

export type SuccessApiResponse<TData, TMessage extends string> = {
  status: "success";
  message: TMessage;
  data: TData;
};

// Every endpoint can also return this shape when validation, authorization,
// or an application error occurs. `data` may contain error details or be null.
export type ApiErrorResponse = {
  status: "fail" | "error";
  message: string;
  data: unknown;
};

export interface ValidationErrorItem {
  field: string;
  message: string;
}

export interface ValidationErrorResponseData {
  errors: ValidationErrorItem[];
}

export interface Pagination {
  page: number;
  limit: number;
  totalDocuments: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export type CompanyStatus = "active" | "inactive";
export type CompanyType = "roofing" | "scaffolding";

export interface Company {
  id: string;
  type: CompanyType;
  registeredBusinessName: string;
  companyNumber: string | null;
  vatNumber: string | null;
  email: string;
  phone: string | null;
  fullAddress: string;
  status: CompanyStatus;
  createdAt: string;
  updatedAt: string;
}

// ============================================================================
// API 1: POST /api/v1/companies (Create Company)
// ============================================================================

export interface CreateCompanyRequestBody {
  type: CompanyType;
  registeredBusinessName: string;
  companyNumber?: string;
  vatNumber?: string;
  email: string;
  phone?: string;
  fullAddress: string;
  status?: CompanyStatus;
}

export interface CreateCompanyResponseData {
  company: Company;
}

export type CreateCompanyResponse =
  | SuccessApiResponse<
      CreateCompanyResponseData,
      "Company created successfully"
    >
  | ApiErrorResponse;

// ============================================================================
// API 2: GET /api/v1/companies (Get All Companies with Pagination & Filter)
// ============================================================================

export interface GetCompaniesQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: CompanyStatus;
  type?: CompanyType;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}

export interface GetCompaniesResponseData {
  companies: Company[];
  pagination: Pagination;
}

export type GetCompaniesResponse =
  | SuccessApiResponse<
      GetCompaniesResponseData,
      "Companies retrieved successfully"
    >
  | ApiErrorResponse;

// ============================================================================
// API 3: GET /api/v1/companies/:id (Get Company by ID)
// ============================================================================

export interface GetCompanyDetailsResponseData {
  company: Company;
}

export type GetCompanyDetailsResponse =
  | SuccessApiResponse<
      GetCompanyDetailsResponseData,
      "Company retrieved successfully"
    >
  | ApiErrorResponse;

// ============================================================================
// API 4: PATCH /api/v1/companies/:id (Update Company)
// ============================================================================

export interface UpdateCompanyRequestBody {
  type?: CompanyType;
  registeredBusinessName?: string;
  companyNumber?: string;
  vatNumber?: string;
  email?: string;
  phone?: string;
  fullAddress?: string;
  status?: CompanyStatus;
}

export interface UpdateCompanyResponseData {
  company: Company;
}

export type UpdateCompanyResponse =
  | SuccessApiResponse<
      UpdateCompanyResponseData,
      "Company updated successfully"
    >
  | ApiErrorResponse;

// `data` of the 400 "cannot be made inactive" error
export interface UpdateCompanyBlockedErrorData {
  activeContracts: number;
  unfinishedJobs: number;
  activeGangs: number;
}

// ============================================================================
// API 5: DELETE /api/v1/companies/:id (Delete Company)
// ============================================================================

// `data` of the 400 "cannot be deleted" error
export interface DeleteCompanyBlockedErrorData {
  users: number;
  clients: number;
  sorLines: number;
  contracts: number;
  jobs: number;
  gangs: number;
}

export type DeleteCompanyResponse =
  SuccessApiResponse<null, "Company deleted successfully"> | ApiErrorResponse;

// Types for the Company API (/api/v1/companies), for the frontend only. This
// file has no imports and describes JSON values only, so copy it into the
// frontend project as it is. No backend code imports it. The guide is
// docs/api-integration-guides/companyApiIntegrationGuide.md.

// ============================================================================
// Shared shapes
// ============================================================================

export type ApiStatus = "success" | "fail" | "error";

export type SuccessApiResponse<TData, TMessage extends string> = {
  status: "success";
  message: TMessage;
  data: TData;
};

// Any endpoint can return this instead of its success shape. status is "fail"
// for a 4xx and "error" for a 5xx. data is null, except for a validation error.
export type ApiErrorResponse = {
  status: "fail" | "error";
  message: string;
  data: ValidationErrorData | null;
};

// data of a 400 "Validation failed". field is the name of the invalid value
// (e.g. "email"), or "" for an error about the whole body or query (e.g. an
// unknown field, or an empty update)
export interface ValidationErrorData {
  errors: { field: string; message: string }[];
}

// Pagination details returned next to a paginated list
export interface Pagination {
  page: number;
  limit: number;
  totalDocuments: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export type CompanyStatus = "active" | "inactive";

// At most one company exists per type, so there are at most two companies
export type CompanyType = "roofing" | "scaffolding";

export interface Company {
  _id: string;
  type: CompanyType;
  // Unique (an exact, case-sensitive match counts as taken)
  registeredBusinessName: string;
  // Company registration number. Unique among the companies that have one
  companyNumber: string | null;
  vatNumber: string | null;
  // Stored in lowercase
  email: string;
  phone: string | null;
  fullAddress: string;
  status: CompanyStatus;
  // ISO 8601 date-time strings
  createdAt: string;
  updatedAt: string;
}

// ============================================================================
// API 1: POST /api/v1/companies (Create a company)
// ============================================================================

// Every string is trimmed and must not be empty. A field left out is stored as
// null (status as "active")
export interface CreateCompanyRequestBody {
  // Must be a type no other company has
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
// API 2: GET /api/v1/companies (List companies)
// ============================================================================

// Sent as URL query parameters (so as strings); every one is optional
export interface GetCompaniesQueryParams {
  // Case-insensitive, matches part of registeredBusinessName, companyNumber or vatNumber
  search?: string;
  status?: CompanyStatus;
  type?: CompanyType;
  // Integer >= 1, default 1
  page?: number;
  // Integer >= 1, default 10
  limit?: number;
  // Default "createdAt". The API accepts any field name; these are the ones
  // worth sorting on
  sortBy?:
    | "createdAt"
    | "registeredBusinessName"
    | "companyNumber"
    | "status"
    | "type";
  // Default "desc" (newest first)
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
// API 3: GET /api/v1/companies/:id (One company)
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
// API 4: PATCH /api/v1/companies/:id (Update a company)
// ============================================================================

// Send at least one field. Every string is trimmed and must not be empty, so a
// field that has a value cannot be cleared back to null
export type UpdateCompanyRequestBody = Partial<CreateCompanyRequestBody>;

export interface UpdateCompanyResponseData {
  company: Company;
}

export type UpdateCompanyResponse =
  | SuccessApiResponse<
      UpdateCompanyResponseData,
      "Company updated successfully"
    >
  | ApiErrorResponse;

// data of the 400 "cannot be made inactive" error of an update
export interface UpdateCompanyBlockedErrorData {
  activeContracts: number;
  unfinishedJobs: number;
  activeGangs: number;
}

// ============================================================================
// API 5: DELETE /api/v1/companies/:id (Delete a company)
// ============================================================================

// data of the 400 "cannot be deleted" error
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

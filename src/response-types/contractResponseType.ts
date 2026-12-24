// Types for the Contract API (/api/v1/contracts), for the frontend only. This
// file has no imports and describes JSON values only, so copy it into the
// frontend project as it is. No backend code imports it. The guide is
// docs/api-integration-guides/contractApiIntegrationGuide.md.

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
// (e.g. "title"), or "" for an error about the whole body or query (e.g. an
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
export interface Company {
  _id: string;
  type: "roofing" | "scaffolding";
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

export type SorLineUnit =
  "M2" | "M" | "M3" | "EACH" | "PAIR" | "ITEM" | "HOUR" | "WEEK";

export type SorLineStatus = "active" | "inactive";

export interface SorLine {
  _id: string;
  code: string;
  description: string;
  unit: SorLineUnit;
  // Whole pence (599 is £5.99)
  rateInPence: number;
  status: SorLineStatus;
  // Replaces companyId. null if the company no longer exists
  companyDetails: Company | null;
  // ISO 8601 date-time strings
  createdAt: string;
  updatedAt: string;
}

export type ClientType = "individual" | "business";
// private: came directly. platform: came through a platform
export type ClientSourceType = "private" | "platform";
export type ClientStatus = "active" | "inactive";
export interface ClientSource {
  type: ClientSourceType;
  // Both set for a platform source, both null for a private one
  platformName: string | null;
  platformReference: string | null;
  description: string | null;
}

export interface Client {
  _id: string;
  fullName: string;
  clientType: ClientType;
  // Set for a business client, null for an individual
  registeredBusinessName: string | null;
  companyNumber: string | null;
  vatNumber: string | null;
  // Stored in lowercase. Not unique
  email: string;
  phone: string;
  fullAddress: string;
  source: ClientSource;
  status: ClientStatus;
  notes: string | null;
  // ISO 8601 date-time strings
  createdAt: string;
  updatedAt: string;
  // Ids of the companies the client works with
  companyIds: string[];
}

export type ContractStatus = "active" | "inactive";

// A SOR line as agreed on the contract, copied when the contract was created
export interface ContractSorLine {
  _id: string;
  code: string;
  description: string;
  unit: SorLineUnit;
  // Whole pence, the agreed rate
  rateInPence: number;
  // The SOR line it was copied from, as it is now. null if it no longer exists
  sorLineDetails:
    (Omit<SorLine, "companyDetails"> & { companyId: string }) | null;
}

export interface Contract {
  _id: string;
  // Unique, "CON-" and 6 characters, made by the server. Never changes
  code: string;
  title: string;
  // Unique
  reference: string;
  description: string;
  // ISO 8601 date-time strings, at 00:00 UTC
  startDate: string;
  endDate: string;
  status: ContractStatus;
  clientDetails: Client | null;
  companyDetails: Company | null;
  sorLines: ContractSorLine[];
  createdAt: string;
  updatedAt: string;
}

export interface ContractResponseData {
  contract: Contract;
}

// ============================================================================
// API 1: POST /api/v1/contracts (Create)
// ============================================================================

export interface CreateContractRequestBody {
  title: string;
  reference: string;
  description: string;
  clientId: string;
  companyId: string;
  // YYYY-MM-DD
  startDate: string;
  endDate: string;
  // Default "active"
  status?: ContractStatus;
  // At least one, no duplicates, all of the contract's company
  sorLineIds: string[];
}

export type CreateContractResponse =
  | SuccessApiResponse<ContractResponseData, "Contract created successfully">
  | ApiErrorResponse;

// ============================================================================
// API 2: GET /api/v1/contracts (List)
// ============================================================================

export interface GetContractsQueryParams {
  search?: string;
  status?: ContractStatus;
  clientId?: string;
  companyId?: string;
  page?: number;
  limit?: number;
  sortBy?: "createdAt" | "reference" | "startDate" | "endDate" | "status";
  sortOrder?: "asc" | "desc";
}

export interface GetContractsResponseData {
  contracts: Contract[];
  pagination: Pagination;
}

export type GetContractsResponse =
  | SuccessApiResponse<
      GetContractsResponseData,
      "Contracts retrieved successfully"
    >
  | ApiErrorResponse;

// ============================================================================
// API 3: GET /api/v1/contracts/:id (One contract)
// ============================================================================

export type GetContractDetailsResponse =
  | SuccessApiResponse<ContractResponseData, "Contract retrieved successfully">
  | ApiErrorResponse;

// ============================================================================
// API 4: PATCH /api/v1/contracts/:id (Update)
// ============================================================================

// Send at least one field. sorLineIds is the full list the contract should have
export type UpdateContractRequestBody = Partial<CreateContractRequestBody>;

export type UpdateContractResponse =
  | SuccessApiResponse<ContractResponseData, "Contract updated successfully">
  | ApiErrorResponse;

// ============================================================================
// API 5: DELETE /api/v1/contracts/:id (Delete)
// ============================================================================

// data of a 400 when jobs block an update or delete: only the counts that apply
export interface ContractGuardErrorData {
  jobs?: number;
  jobVisits?: number;
  unfinishedJobs?: number;
}

export type DeleteContractResponse =
  SuccessApiResponse<null, "Contract deleted successfully"> | ApiErrorResponse;

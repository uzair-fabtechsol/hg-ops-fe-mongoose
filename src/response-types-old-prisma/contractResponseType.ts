// This file is intentionally framework-independent. Copy it directly into a
// frontend project; it has no backend imports and represents JSON values only.

export type ApiStatus = "success" | "fail" | "error";

export type SuccessApiResponse<TData, TMessage extends string> = {
  status: "success";
  message: TMessage;
  data: TData;
};

// Every endpoint can also return this shape when validation or an
// application error occurs. `data` may contain error details or be null.
export type ApiErrorResponse = {
  status: "fail" | "error";
  message: string;
  data: unknown;
};

export type ContractStatus = "active" | "inactive";

export type ContractSorLineUnit =
  "M2" | "M" | "M3" | "EACH" | "PAIR" | "ITEM" | "HOUR" | "WEEK";

export interface ContractClient {
  id: string;
  fullName: string;
  clientType: "individual" | "business";
  registeredBusinessName: string | null;
  companyNumber: string | null;
  vatNumber: string | null;
  email: string;
  phone: string;
  fullAddress: string;
  source: {
    type: "private" | "platform";
    platformName: string | null;
    platformReference: string | null;
    description: string | null;
  };
  status: "active" | "inactive";
  notes: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ContractCompany {
  id: string;
  registeredBusinessName: string;
  companyNumber: string | null;
  vatNumber: string | null;
  email: string;
  phone: string | null;
  fullAddress: string;
  status: "active" | "inactive";
  createdAt: string;
  updatedAt: string;
}

// The SOR line a contract SOR line was copied from, as it is today. Its values
// can differ from the copy kept on the contract.
export interface ContractSorLineSource {
  id: string;
  code: string;
  description: string;
  unit: ContractSorLineUnit;
  // Whole pence: 599 means £5.99
  rateInPence: number;
  status: "active" | "inactive";
  companyId: string;
  createdAt: string;
  updatedAt: string;
}

// A copy of a SOR line, taken when it was added to the contract. A later change
// of the SOR line does not change it.
export interface ContractSorLine {
  id: string;
  // The contract this copy belongs to
  contractId: string;
  code: string;
  description: string;
  unit: ContractSorLineUnit;
  // Whole pence: 599 means £5.99
  rateInPence: number;
  createdAt: string;
  updatedAt: string;
  // The SOR line it was copied from, whose id is sorLineDetails.id
  sorLineDetails: ContractSorLineSource | null;
}

// Every contract response carries its client, company and SOR lines. Their ids
// are clientDetails.id and companyDetails.id.
export interface Contract {
  id: string;
  reference: string;
  description: string;
  // ISO date-time at 00:00 UTC of the chosen day
  startDate: string;
  endDate: string;
  status: ContractStatus;
  createdAt: string;
  updatedAt: string;
  clientDetails: ContractClient;
  companyDetails: ContractCompany;
  contractSorLineDetails: ContractSorLine[];
}

export interface Pagination {
  page: number;
  limit: number;
  totalDocuments: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

// ============================================================================
// API 1: POST /api/v1/contracts (Create Contract)
// ============================================================================

export interface CreateContractRequestBody {
  // Unique among all contracts
  reference: string;
  description: string;
  // Must be linked to companyId
  clientId: string;
  companyId: string;
  // YYYY-MM-DD. endDate cannot be before startDate
  startDate: string;
  endDate: string;
  // Defaults to "active"
  status?: ContractStatus;
  // At least one, without duplicates, all of the same company as companyId
  sorLineIds: string[];
}

export interface CreateContractResponseData {
  contract: Contract;
}

// `data` of the 404 "One or more of the selected SOR lines were not found" error
// and of the 400 "The SOR lines ... do not belong to ..." error
export interface CreateContractSorLinesErrorData {
  sorLineIds: string[];
}

export type CreateContractResponse =
  | SuccessApiResponse<
      CreateContractResponseData,
      "Contract created successfully"
    >
  | ApiErrorResponse;

// ============================================================================
// API 2: GET /api/v1/contracts (Get All Contracts with Pagination, Search & Filters)
// ============================================================================

export type GetContractsSortBy =
  "createdAt" | "reference" | "startDate" | "endDate" | "status";

export interface GetContractsQuery {
  // Case-insensitive search across reference and description
  search?: string;
  status?: ContractStatus;
  clientId?: string;
  companyId?: string;
  page?: number;
  limit?: number;
  sortBy?: GetContractsSortBy;
  sortOrder?: "asc" | "desc";
}

export interface GetContractsResponseData {
  contracts: Contract[];
  pagination: Pagination;
}

// ============================================================================
// API 3: GET /api/v1/contracts/:id (Get Contract Details)
// ============================================================================

export interface GetContractDetailsResponseData {
  contract: Contract;
}

export type GetContractDetailsResponse =
  | SuccessApiResponse<
      GetContractDetailsResponseData,
      "Contract retrieved successfully"
    >
  | ApiErrorResponse;

export type GetContractsResponse =
  | SuccessApiResponse<
      GetContractsResponseData,
      "Contracts retrieved successfully"
    >
  | ApiErrorResponse;

// ============================================================================
// API 4: PATCH /api/v1/contracts/:id (Update Contract)
// ============================================================================

// Send at least one field
export interface UpdateContractRequestBody {
  reference?: string;
  description?: string;
  clientId?: string;
  companyId?: string;
  // YYYY-MM-DD
  startDate?: string;
  endDate?: string;
  status?: ContractStatus;
  // The full list of SOR lines the contract should have after the update
  sorLineIds?: string[];
}

export interface UpdateContractResponseData {
  contract: Contract;
}

// `data` of the blocked update errors, one shape per error
export type UpdateContractBlockedErrorData =
  | { jobs: number }
  | { jobVisits: number }
  | { unfinishedJobs: number }
  // Also sent by the SOR line "not found" and "do not belong to" errors
  | { sorLineIds: string[] };

export type UpdateContractResponse =
  | SuccessApiResponse<
      UpdateContractResponseData,
      "Contract updated successfully"
    >
  | ApiErrorResponse;

// ============================================================================
// API 5: DELETE /api/v1/contracts/:id (Delete Contract)
// ============================================================================

export type DeleteContractResponseData = null;

// `data` of the 400 "Contract ... cannot be deleted" error
export interface DeleteContractBlockedErrorData {
  jobs: number;
  jobVisitSorLines: number;
}

export type DeleteContractResponse =
  | SuccessApiResponse<
      DeleteContractResponseData,
      "Contract deleted successfully"
    >
  | ApiErrorResponse;

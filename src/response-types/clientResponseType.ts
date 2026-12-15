// Types for the Client API (/api/v1/clients), for the frontend only. This file
// has no imports and describes JSON values only, so copy it into the frontend
// project as it is. No backend code imports it. The guide is
// docs/api-integration-guides/clientApiIntegrationGuide.md.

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
// for a 4xx and "error" for a 5xx. data is null, except in the cases below.
export type ApiErrorResponse = {
  status: "fail" | "error";
  message: string;
  data:
    | ValidationErrorData
    | ClientCompaniesNotFoundErrorData
    | ClientContractsErrorData
    | null;
};

// data of a 400 "Validation failed". field is the path of the invalid value
// (e.g. "source.type" or "companyIds.1"), or "" for an error about the whole
// body or query (e.g. an unknown field, or an empty update)
export interface ValidationErrorData {
  errors: { field: string; message: string }[];
}

// data of a 404 "One or more of the selected companies were not found...":
// the company ids sent that match no company
export interface ClientCompaniesNotFoundErrorData {
  companyIds: string[];
}

// data of a 400 that a client's contracts caused (a delete, or removing a
// company the client has contracts with): how many contracts
export interface ClientContractsErrorData {
  contracts: number;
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

export type ClientType = "individual" | "business";

// private: came directly. platform: came through a platform
export type ClientSourceType = "private" | "platform";

export type ClientStatus = "active" | "inactive";

export interface ClientCompany {
  _id: string;
  type: "roofing" | "scaffolding";
  registeredBusinessName: string;
  companyNumber: string | null;
  vatNumber: string | null;
  email: string;
  phone: string | null;
  fullAddress: string;
  status: "active" | "inactive";
  // ISO 8601 date-time strings
  createdAt: string;
  updatedAt: string;
}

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
  // The companies the client works with (at least one). companyIds is not
  // sent: the ids are the _id of each company
  companyDetails: ClientCompany[];
}

// A response holding one client
export interface ClientResponseData {
  client: Client;
}

// ============================================================================
// API 1: POST /api/v1/clients (Create a client)
// ============================================================================

// Every string is trimmed and must not be empty. A business client needs
// registeredBusinessName; an individual cannot have it, companyNumber or vatNumber
export interface CreateClientRequestBody {
  fullName: string;
  clientType: ClientType;
  registeredBusinessName?: string;
  companyNumber?: string;
  vatNumber?: string;
  email: string;
  phone: string;
  fullAddress: string;
  source: {
    type: ClientSourceType;
    // Both required for a platform source, not allowed for a private one
    platformName?: string;
    platformReference?: string;
    description?: string;
  };
  // Default "active"
  status?: ClientStatus;
  notes?: string;
  // Companies' _ids: at least one, no duplicates
  companyIds: string[];
}

export type CreateClientResponse =
  | SuccessApiResponse<ClientResponseData, "Client created successfully">
  | ApiErrorResponse;

// ============================================================================
// API 2: GET /api/v1/clients (List clients)
// ============================================================================

// Sent as URL query parameters (so as strings); every one is optional
export interface GetClientsQueryParams {
  // Case-insensitive, matches part of fullName, email, registeredBusinessName or companyNumber
  search?: string;
  clientType?: ClientType;
  // Matches source.type
  sourceType?: ClientSourceType;
  status?: ClientStatus;
  // A company's _id: clients linked to it, even if they also belong to others
  companyId?: string;
  // Integer >= 1, default 1
  page?: number;
  // Integer 1 to 100, default 10
  limit?: number;
  // Default "createdAt"
  sortBy?: "createdAt" | "fullName" | "email" | "registeredBusinessName";
  // Default "desc" (newest first)
  sortOrder?: "asc" | "desc";
}

export interface GetClientsResponseData {
  clients: Client[];
  pagination: Pagination;
}

export type GetClientsResponse =
  | SuccessApiResponse<GetClientsResponseData, "Clients retrieved successfully">
  | ApiErrorResponse;

// ============================================================================
// API 3: PATCH /api/v1/clients/:id/status (Activate or deactivate a client)
// ============================================================================

export interface UpdateClientStatusRequestBody {
  status: ClientStatus;
}

export type UpdateClientStatusResponse =
  | SuccessApiResponse<ClientResponseData, "Client status updated successfully">
  | ApiErrorResponse;

// ============================================================================
// API 4: PATCH /api/v1/clients/:id (Update a client)
// ============================================================================

// Send at least one field. Strings are trimmed and must not be empty. source
// and companyIds replace the whole stored value
export interface UpdateClientRequestBody {
  fullName?: string;
  clientType?: ClientType;
  registeredBusinessName?: string;
  // null clears the number
  companyNumber?: string | null;
  vatNumber?: string | null;
  email?: string;
  phone?: string;
  fullAddress?: string;
  source?: CreateClientRequestBody["source"];
  // Companies' _ids: at least one, no duplicates
  companyIds?: string[];
  status?: ClientStatus;
  // null clears the notes
  notes?: string | null;
}

export type UpdateClientResponse =
  | SuccessApiResponse<ClientResponseData, "Client updated successfully">
  | ApiErrorResponse;

// ============================================================================
// API 5: DELETE /api/v1/clients/:id (Delete a client)
// ============================================================================

// data of the 400 "cannot be deleted" error, and of the update error for
// removing a company that has jobs or contracts with the client
export interface ClientInUseErrorData {
  jobs: number;
  contracts: number;
}

export type DeleteClientResponse =
  SuccessApiResponse<null, "Client deleted successfully"> | ApiErrorResponse;

// ============================================================================
// API 6: GET /api/v1/clients/:id (One client)
// ============================================================================

export type GetClientDetailsResponse =
  | SuccessApiResponse<ClientResponseData, "Client retrieved successfully">
  | ApiErrorResponse;

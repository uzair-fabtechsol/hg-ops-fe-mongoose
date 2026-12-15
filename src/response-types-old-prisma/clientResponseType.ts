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

export type ClientType = "individual" | "business";

export type ClientSourceType = "private" | "platform";

export type ClientStatus = "active" | "inactive";

export interface ClientSource {
  type: ClientSourceType;
  // null for private clients
  platformName: string | null;
  platformReference: string | null;
  description: string | null;
}

export interface ClientCompany {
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

export interface Client {
  id: string;
  fullName: string;
  clientType: ClientType;
  // null for individual clients
  registeredBusinessName: string | null;
  companyNumber: string | null;
  vatNumber: string | null;
  email: string;
  phone: string;
  fullAddress: string;
  source: ClientSource;
  status: ClientStatus;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
  // The companies the client belongs to, read each id from companyDetails[].id
  companyDetails: ClientCompany[];
}

// ============================================================================
// API 1: POST /api/v1/clients (Create Client)
// ============================================================================

export interface CreateClientSourceRequestBody {
  type: ClientSourceType;
  // Both are required when type is "platform", not allowed for "private"
  platformName?: string;
  platformReference?: string;
  description?: string;
}

export interface CreateClientRequestBody {
  fullName: string;
  clientType: ClientType;
  // Required when clientType is "business", not allowed for "individual"
  registeredBusinessName?: string;
  companyNumber?: string;
  vatNumber?: string;
  email: string;
  phone: string;
  fullAddress: string;
  source: CreateClientSourceRequestBody;
  // Defaults to "active"
  status?: ClientStatus;
  notes?: string;
  // At least one, without duplicates
  companyIds: string[];
}

export interface CreateClientResponseData {
  client: Client;
}

// `data` of the 404 error for companies that do not exist
export interface CreateClientMissingCompaniesErrorData {
  companyIds: string[];
}

export type CreateClientResponse =
  | SuccessApiResponse<CreateClientResponseData, "Client created successfully">
  | ApiErrorResponse;

// ============================================================================
// API 2: GET /api/v1/clients (Get All Clients with Pagination, Search & Filters)
// ============================================================================

export interface Pagination {
  page: number;
  limit: number;
  totalDocuments: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export type GetClientsSortBy =
  "createdAt" | "fullName" | "email" | "registeredBusinessName";

export interface GetClientsQuery {
  // Searches fullName, email, registeredBusinessName and companyNumber
  search?: string;
  clientType?: ClientType;
  // Filters on source.type
  sourceType?: ClientSourceType;
  status?: ClientStatus;
  // Clients linked to this company
  companyId?: string;
  page?: number;
  limit?: number;
  sortBy?: GetClientsSortBy;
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
// API 3: PATCH /api/v1/clients/:id/status (Activate or Deactivate Client)
// ============================================================================

export interface UpdateClientStatusRequestBody {
  status: ClientStatus;
}

export interface UpdateClientStatusResponseData {
  client: Client;
}

export type UpdateClientStatusResponse =
  | SuccessApiResponse<
      UpdateClientStatusResponseData,
      "Client status updated successfully"
    >
  | ApiErrorResponse;

// ============================================================================
// API 4: PATCH /api/v1/clients/:id (Update Client)
// ============================================================================

// Send only what changes, at least one field
export interface UpdateClientRequestBody {
  fullName?: string;
  clientType?: ClientType;
  // Required when changing to "business", not allowed for "individual"
  registeredBusinessName?: string;
  // null clears the value
  companyNumber?: string | null;
  vatNumber?: string | null;
  email?: string;
  phone?: string;
  fullAddress?: string;
  // Replaces the whole source
  source?: CreateClientSourceRequestBody;
  // Replaces the whole list: at least one, without duplicates
  companyIds?: string[];
  status?: ClientStatus;
  // null clears the notes
  notes?: string | null;
}

export interface UpdateClientResponseData {
  client: Client;
}

export type UpdateClientResponse =
  | SuccessApiResponse<UpdateClientResponseData, "Client updated successfully">
  | ApiErrorResponse;

// ============================================================================
// API 5: DELETE /api/v1/clients/:id (Delete Client)
// ============================================================================

// `data` of the blocked delete error, and of the update error for removing a
// company that has jobs or contracts of the client
export interface ClientInUseErrorData {
  jobs: number;
  contracts: number;
}

export type DeleteClientResponse =
  SuccessApiResponse<null, "Client deleted successfully"> | ApiErrorResponse;

// ============================================================================
// API 6: GET /api/v1/clients/:id (Get Client Details)
// ============================================================================

export interface GetClientDetailsResponseData {
  client: Client;
}

export type GetClientDetailsResponse =
  | SuccessApiResponse<
      GetClientDetailsResponseData,
      "Client retrieved successfully"
    >
  | ApiErrorResponse;

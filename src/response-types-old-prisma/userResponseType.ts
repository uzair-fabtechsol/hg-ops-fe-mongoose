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

export type UserAccountStatus = "active" | "inactive";

export type UserRole =
  | "administrator"
  | "director"
  | "roofingPlanner"
  | "scaffOpsController"
  | "accounts"
  | "roofingOperative"
  | "scaffoldingOperative"
  | "wallboard"
  | "opsLeaderPreSurveys";

// ============================================================================
// API 1: POST /api/v1/users (Create User)
// ============================================================================

export interface CreateUserRequestBody {
  // Required for office and field roles, not allowed for the wallboard
  fullName?: string;
  email?: string;
  accountStatus?: UserAccountStatus;
  role: UserRole;
  // Required for every role except administrator, director, accounts and wallboard
  companyId?: string;
  // Field roles only. In pounds with at most 2 decimals, e.g. 19.99
  // (returned as hourlyRateInPence)
  hourlyRate?: number;
  // Only with hourlyRate. "YYYY-MM-DD", today (UTC) or later; today if not sent
  hourlyRateEffectiveDate?: string;
  // Only with hourlyRate
  hourlyRateReason?: string;
}

export type UserHourlyRateChangeType = "initial" | "increased" | "decreased";

export interface UserChangedBy {
  id: string;
  fullName: string;
  email: string | null;
  role: UserRole;
}

export interface UserHourlyRateHistory {
  // Whole pence. null when the user had no rate before
  fromRateInPence: number | null;
  toRateInPence: number;
  changeType: UserHourlyRateChangeType;
  // The user who made the change; their id is changedByUserDetails.id
  changedByUserDetails: UserChangedBy | null;
  changedAt: string;
  // The day the rate applies from, at 00:00 UTC
  effectiveDate: string;
  reason: string | null;
}

export interface User {
  id: string;
  fullName: string;
  email: string | null;
  employeeId: string | null;
  accountStatus: UserAccountStatus;
  role: UserRole;
  // Whole pence: 1999 means £19.99. Field roles only; null for other roles or
  // when no rate is set
  hourlyRateInPence: number | null;
  // Every change of the rate, oldest first. Empty when none has been recorded
  hourlyRateHistory: UserHourlyRateHistory[];
  // true only for a scaffoldingOperative an administrator made an inspector
  isInspector: boolean;
  createdAt: string;
  updatedAt: string;
}

// Office roles: credentials are emailed to the user.
export interface CreateOfficeUserResponseData {
  user: UserWithCompany;
  // false if the user was saved but the credentials email failed to send
  emailSent: boolean;
}

// Field roles: the generated 4-digit PIN is returned once and never stored in plain text.
// The employee ID is in `user.employeeId`.
export interface CreateFieldUserResponseData {
  user: UserWithCompany;
  pin: string;
}

// Wallboard: the generated 8-character access code is returned once and stored hashed.
export interface CreateWallboardUserResponseData {
  user: UserWithCompany;
  accessCode: string;
}

export type CreateUserResponseData =
  | CreateOfficeUserResponseData
  | CreateFieldUserResponseData
  | CreateWallboardUserResponseData;

export type CreateUserResponse =
  | SuccessApiResponse<CreateUserResponseData, "User created successfully">
  | ApiErrorResponse;

// ============================================================================
// API 2: GET /api/v1/users/:id (Get User Details)
// ============================================================================

export interface UserCompany {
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

// A user with its company attached (the company id is companyDetails.id).
// `companyDetails` is null for administrator, director, accounts and wallboard
// (they have no company).
export interface UserWithCompany extends User {
  companyDetails: UserCompany | null;
}

export interface GetUserDetailsResponseData {
  user: UserWithCompany;
}

export type GetUserDetailsResponse =
  | SuccessApiResponse<
      GetUserDetailsResponseData,
      "User retrieved successfully"
    >
  | ApiErrorResponse;

// ============================================================================
// API 3: GET /api/v1/users (Get All Users with Pagination, Search & Filters)
// ============================================================================

export interface Pagination {
  page: number;
  limit: number;
  totalDocuments: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export type GetUsersSortBy =
  "createdAt" | "fullName" | "email" | "employeeId" | "role" | "accountStatus";

export interface GetUsersQuery {
  search?: string;
  accountStatus?: UserAccountStatus;
  // One UserRole or several separated by commas, e.g. "accounts,director"
  roles?: string;
  companyId?: string;
  // Only "true" is accepted: when sent, only inspectors are returned
  isInspector?: "true";
  page?: number;
  limit?: number;
  sortBy?: GetUsersSortBy;
  sortOrder?: "asc" | "desc";
}

export interface GetUsersResponseData {
  users: UserWithCompany[];
  pagination: Pagination;
}

export type GetUsersResponse =
  | SuccessApiResponse<GetUsersResponseData, "Users retrieved successfully">
  | ApiErrorResponse;

// ============================================================================
// API 4: PATCH /api/v1/users/:id/account-status (Update User Account Status)
// ============================================================================

export interface UpdateUserAccountStatusRequestBody {
  accountStatus: UserAccountStatus;
}

export interface UpdateUserAccountStatusResponseData {
  user: UserWithCompany;
}

export type UpdateUserAccountStatusResponse =
  | SuccessApiResponse<
      UpdateUserAccountStatusResponseData,
      "User account status updated successfully"
    >
  | ApiErrorResponse;

// ============================================================================
// API 5: PATCH /api/v1/users/:id/hourly-rate (Update User Hourly Rate)
// ============================================================================

export interface UpdateUserHourlyRateRequestBody {
  // In pounds with at most 2 decimals, e.g. 19.99 (returned as hourlyRateInPence).
  // Must differ from the current rate
  hourlyRate: number;
  // "YYYY-MM-DD", today (UTC) or later; today if not sent
  effectiveDate?: string;
  reason?: string;
}

export interface UpdateUserHourlyRateResponseData {
  user: UserWithCompany;
}

export type UpdateUserHourlyRateResponse =
  | SuccessApiResponse<
      UpdateUserHourlyRateResponseData,
      "User hourly rate updated successfully"
    >
  | ApiErrorResponse;

// ============================================================================
// API 6: PATCH /api/v1/users/:id/inspector-status (Update User Inspector Status)
// ============================================================================

export interface UpdateUserInspectorStatusRequestBody {
  // true is allowed for a scaffoldingOperative only, false for any user
  isInspector: boolean;
}

export interface UpdateUserInspectorStatusResponseData {
  user: UserWithCompany;
}

export type UpdateUserInspectorStatusResponse =
  | SuccessApiResponse<
      UpdateUserInspectorStatusResponseData,
      "User inspector status updated successfully"
    >
  | ApiErrorResponse;

// ============================================================================
// API 7: GET /api/v1/users/stats/overview (Get User Stats Overview)
// ============================================================================

export interface GetUsersStatsOverviewResponseData {
  // Every user, whatever the role or account status
  totalUsers: number;
  activeUsers: number;
  inactiveUsers: number;
  // Active and inactive users with isInspector true
  inspectors: number;
}

export type GetUsersStatsOverviewResponse =
  | SuccessApiResponse<
      GetUsersStatsOverviewResponseData,
      "User stats retrieved successfully"
    >
  | ApiErrorResponse;

// ============================================================================
// API 8: PATCH /api/v1/users/:id (Update User)
// ============================================================================

// Send at least one field. The role cannot be changed
export interface UpdateUserRequestBody {
  fullName?: string;
  // Office roles only
  email?: string;
  // Only for roles that belong to a company
  companyId?: string;
}

export interface UpdateUserResponseData {
  user: UserWithCompany;
}

// `data` of the 400 "The company of this user cannot be changed" error
export interface UpdateUserBlockedErrorData {
  gangs: number;
}

export type UpdateUserResponse =
  | SuccessApiResponse<UpdateUserResponseData, "User updated successfully">
  | ApiErrorResponse;

// ============================================================================
// API 9: DELETE /api/v1/users/:id (Delete User)
// ============================================================================

// `data` of the 400 "cannot be deleted" error
export interface DeleteUserBlockedErrorData {
  gangs: number;
  gangHistories: number;
  jobHistories: number;
  auditLogs: number;
  rateChanges: number;
}

export type DeleteUserResponse =
  SuccessApiResponse<null, "User deleted successfully"> | ApiErrorResponse;

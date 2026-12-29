// Types for the User API (/api/v1/users), for the frontend only. This file has
// no imports and describes JSON values only, so copy it into the frontend
// project as it is. No backend code imports it. The guide is
// docs/api-integration-guides/userApiIntegrationGuide.md.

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

// data of a 400 "Validation failed". field is the path of the invalid value
// (e.g. "hourlyRate", or "roles.1" for the second role in the list), or "" for
// an error about the whole body or query (e.g. an unknown field)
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

// Office roles: sign in with email + password (emailed on creation)
export type OfficeRole =
  | "administrator"
  | "director"
  | "roofingPlanner"
  | "scaffOpsController"
  | "accounts";

// Field roles: sign in with employee ID + PIN (returned once on creation)
export type FieldRole =
  "roofingOperative" | "scaffoldingOperative" | "opsLeaderPreSurveys";

// Roles that can have an hourly rate
export type HourlyRateRole = "roofingOperative" | "scaffoldingOperative";

export type UserAccountStatus = "active" | "inactive";

// The company a user belongs to
export interface UserCompany {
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

// The administrator who made a rate change
export interface UserRateChangedBy {
  _id: string;
  fullName: string;
  email: string | null;
  role: UserRole;
}

// One change of a user's hourly rate, oldest first in the history.
// changedByUserId is not sent: the id is changedByUserDetails._id
export interface UserHourlyRateChange {
  // Whole pence (1550 = £15.50); null for the first rate
  fromRateInPence: number | null;
  toRateInPence: number;
  changeType: "initial" | "increased" | "decreased";
  // When the change was made
  changedAt: string;
  // The day the rate applies from, at 00:00 UTC
  effectiveDate: string;
  reason: string | null;
  // null if that user no longer exists
  changedByUserDetails: UserRateChangedBy | null;
}

// A user as administrators see it. Secrets are never returned. companyId is
// not sent: the company id is companyDetails._id
export interface User {
  _id: string;
  fullName: string;
  // Office roles only; null otherwise
  email: string | null;
  // Field roles only (4 digits); null otherwise
  employeeId: string | null;
  accountStatus: UserAccountStatus;
  role: UserRole;
  // Whole pence (1550 = £15.50). roofingOperative and scaffoldingOperative only; null otherwise
  hourlyRateInPence: number | null;
  hourlyRateHistory: UserHourlyRateChange[];
  // true only for a scaffoldingOperative made an inspector
  isInspector: boolean;
  createdAt: string;
  updatedAt: string;
  // null for administrator, director, accounts and wallboard
  companyDetails: UserCompany | null;
}

// A response holding one user
export interface UserResponseData {
  user: User;
}

// ============================================================================
// API 1: POST /api/v1/users (Create a user)
// ============================================================================

// One endpoint for every role. The fields allowed depend on the role
export interface CreateUserRequestBody {
  role: UserRole;
  // Required for office and field roles; not allowed for the wallboard
  fullName?: string;
  // Required for office roles; not allowed for field roles and the wallboard
  email?: string;
  // Required for every role except administrator, director, accounts and
  // wallboard, which must not send it
  companyId?: string;
  // Default "active"
  accountStatus?: UserAccountStatus;
  // HourlyRateRole only. In pounds, > 0, at most 2 decimals (15.5 = £15.50)
  hourlyRate?: number;
  // Only with hourlyRate. YYYY-MM-DD, today or later; default today
  hourlyRateEffectiveDate?: string;
  // Only with hourlyRate. Not empty
  hourlyRateReason?: string;
}

// Office roles: the password is emailed to the user, never returned.
// emailSent is false when the email could not be sent (the user is still created)
export interface CreateOfficeUserResponseData {
  user: User;
  emailSent: boolean;
}

// Field roles: the PIN is returned once, here only. The employee ID is user.employeeId
export interface CreateFieldUserResponseData {
  user: User;
  // 4 digits
  pin: string;
}

// Wallboard: the access code is returned once, here only
export interface CreateWallboardResponseData {
  user: User;
  accessCode: string;
}

export type CreateUserResponseData =
  | CreateOfficeUserResponseData
  | CreateFieldUserResponseData
  | CreateWallboardResponseData;

export type CreateUserResponse =
  | SuccessApiResponse<CreateUserResponseData, "User created successfully">
  | ApiErrorResponse;

// ============================================================================
// API 2: GET /api/v1/users/:id (One user)
// ============================================================================

export type GetUserDetailsResponse =
  | SuccessApiResponse<UserResponseData, "User retrieved successfully">
  | ApiErrorResponse;

// ============================================================================
// API 3: GET /api/v1/users (List users)
// ============================================================================

// Sent as URL query parameters (so as strings); every one is optional
export interface GetUsersQueryParams {
  // Case-insensitive, matches part of email, employeeId or fullName
  search?: string;
  accountStatus?: UserAccountStatus;
  // One role, or several separated by commas: "accounts,director"
  roles?: string;
  // A company's _id
  companyId?: string;
  // Only "true" (inspectors only); leave it out for everyone
  isInspector?: "true";
  // Integer >= 1, default 1
  page?: number;
  // Integer 1 to 100, default 10
  limit?: number;
  // Default "createdAt"
  sortBy?:
    | "createdAt"
    | "fullName"
    | "email"
    | "employeeId"
    | "role"
    | "accountStatus";
  // Default "desc" (newest first)
  sortOrder?: "asc" | "desc";
}

export interface GetUsersResponseData {
  users: User[];
  pagination: Pagination;
}

export type GetUsersResponse =
  | SuccessApiResponse<GetUsersResponseData, "Users retrieved successfully">
  | ApiErrorResponse;

// ============================================================================
// API 4: PATCH /api/v1/users/:id/account-status (Activate or deactivate)
// ============================================================================

export interface UpdateUserAccountStatusRequestBody {
  accountStatus: UserAccountStatus;
}

export type UpdateUserAccountStatusResponse =
  | SuccessApiResponse<
      UserResponseData,
      "User account status updated successfully"
    >
  | ApiErrorResponse;

// ============================================================================
// API 5: PATCH /api/v1/users/:id/hourly-rate (Set the hourly rate)
// ============================================================================

export interface UpdateUserHourlyRateRequestBody {
  // In pounds, > 0, at most 2 decimals, different from the current rate
  hourlyRate: number;
  // YYYY-MM-DD, today or later; default today
  effectiveDate?: string;
  // Not empty
  reason?: string;
}

export type UpdateUserHourlyRateResponse =
  | SuccessApiResponse<
      UserResponseData,
      "User hourly rate updated successfully"
    >
  | ApiErrorResponse;

// ============================================================================
// API 6: PATCH /api/v1/users/:id/inspector-status (Set or remove inspector)
// ============================================================================

export interface UpdateUserInspectorStatusRequestBody {
  // true: scaffoldingOperative only. false: any user
  isInspector: boolean;
}

export type UpdateUserInspectorStatusResponse =
  | SuccessApiResponse<
      UserResponseData,
      "User inspector status updated successfully"
    >
  | ApiErrorResponse;

// ============================================================================
// API 7: GET /api/v1/users/stats/overview (User counts)
// ============================================================================

export interface GetUsersStatsOverviewResponseData {
  totalUsers: number;
  activeUsers: number;
  inactiveUsers: number;
  // Users with isInspector true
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
  user: User;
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
  // Job change history entries this user made
  jobHistories: number;
  // Visit history entries this user made
  jobVisitHistories: number;
  auditLogs: number;
  rateChanges: number;
}

export type DeleteUserResponse =
  SuccessApiResponse<null, "User deleted successfully"> | ApiErrorResponse;

// ============================================================================
// API 10: PATCH /api/v1/users/wallboard/access-code (Change the wallboard access code)
// ============================================================================

// No request body and no id: there is only one wallboard user. The new access
// code is returned once, here only
export interface ResetWallboardAccessCodeResponseData {
  user: User;
  accessCode: string;
}

export type ResetWallboardAccessCodeResponse =
  | SuccessApiResponse<
      ResetWallboardAccessCodeResponseData,
      "Wallboard access code changed successfully"
    >
  | ApiErrorResponse;

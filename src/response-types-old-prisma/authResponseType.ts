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

// Pay (the hourly rate and its history) is never returned by the Auth API
export interface User {
  id: string;
  fullName: string;
  // Office roles only; null for field roles and wallboard
  email: string | null;
  // Field roles only; null otherwise
  employeeId: string | null;
  accountStatus: UserAccountStatus;
  role: UserRole;
  // null for administrator, director, accounts and wallboard
  companyId: string | null;
  // true only for a scaffoldingOperative an administrator made an inspector
  isInspector: boolean;
  createdAt: string;
  updatedAt: string;
}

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

// The company id is companyDetails.id. `companyDetails` is null for
// administrator, director, accounts and wallboard
export type UserWithCompany = Omit<User, "companyId"> & {
  companyDetails: UserCompany | null;
};

// ============================================================================
// API 1: POST /api/v1/auth/signup/admin (Admin Signup)
// ============================================================================

export interface AdminSignupRequestBody {
  email: string;
  password: string;
}

export interface AdminSignupResponseData {
  user: User;
}

export type AdminSignupResponse =
  | SuccessApiResponse<
      AdminSignupResponseData,
      "Administrator created successfully"
    >
  | ApiErrorResponse;

// ============================================================================
// API 2: POST /api/v1/auth/signin (Sign In)
// ============================================================================

// Send exactly one of these three bodies. `role` must be the account's own
// role, otherwise the sign-in fails like a wrong credential (401).
// Office roles
export interface OfficeSigninRequestBody {
  role: Extract<
    UserRole,
    | "administrator"
    | "director"
    | "roofingPlanner"
    | "scaffOpsController"
    | "accounts"
  >;
  email: string;
  password: string;
}

// Field roles
export interface FieldSigninRequestBody {
  role: Extract<
    UserRole,
    "roofingOperative" | "scaffoldingOperative" | "opsLeaderPreSurveys"
  >;
  employeeId: string;
  pin: string;
}

// Wallboard
export interface WallboardSigninRequestBody {
  role: Extract<UserRole, "wallboard">;
  accessCode: string;
}

export type SigninRequestBody =
  OfficeSigninRequestBody | FieldSigninRequestBody | WallboardSigninRequestBody;

export interface SigninResponseData {
  // Tokens are set as httpOnly cookies (accessToken, refreshToken), not returned here
  user: UserWithCompany;
}

export type SigninResponse =
  | SuccessApiResponse<SigninResponseData, "Signed in successfully">
  | ApiErrorResponse;

// ============================================================================
// API 3: POST /api/v1/auth/rotate-token (Rotate Tokens)
// ============================================================================

// No request body. The refresh token is read from the `refreshToken` cookie and
// the new access and refresh tokens are set as cookies, not returned in `data`.
export type RotateTokenResponseData = null;

export type RotateTokenResponse =
  | SuccessApiResponse<RotateTokenResponseData, "Tokens rotated successfully">
  | ApiErrorResponse;

// ============================================================================
// API 4: POST /api/v1/auth/logout (Logout)
// ============================================================================

// No request body. The refresh token is read from the `refreshToken` cookie,
// revoked on the server, and both cookies are cleared.
export type LogoutResponseData = null;

export type LogoutResponse =
  | SuccessApiResponse<LogoutResponseData, "Logged out successfully">
  | ApiErrorResponse;

// ============================================================================
// API 5: GET /api/v1/auth/me (Current User)
// ============================================================================

export interface GetMeResponseData {
  user: UserWithCompany;
}

export type GetMeResponse =
  | SuccessApiResponse<GetMeResponseData, "Current user retrieved successfully">
  | ApiErrorResponse;

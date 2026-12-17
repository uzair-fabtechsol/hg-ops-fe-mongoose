// Types for the Auth API (/api/v1/auth), for the frontend only. This file has
// no imports and describes JSON values only, so copy it into the frontend
// project as it is. No backend code imports it. The guide is
// docs/api-integration-guides/authApiIntegrationGuide.md.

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
// for a 4xx and "error" for a 5xx. data is null, except for the cases below.
export type ApiErrorResponse = {
  status: "fail" | "error";
  message: string;
  data: ValidationErrorData | null;
};

// data of a 400 "Validation failed". field is the path of the invalid value
// (e.g. "email"), or "" for an error about the whole body (e.g. an unknown field)
export interface ValidationErrorData {
  errors: { field: string; message: string }[];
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

export type UserAccountStatus = "active" | "inactive";

// The company a user belongs to
export interface UserCompany {
  _id: string;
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

// The signed-in user's own record. Secrets are never returned, and neither is
// pay (hourly rate and its history), because operatives must never see it.
// The company id is companyDetails._id: companyId itself is not sent.
export interface OwnUser {
  _id: string;
  fullName: string;
  // Office roles only; null for field roles and the wallboard
  email: string | null;
  // Field roles only (4 digits); null otherwise
  employeeId: string | null;
  accountStatus: UserAccountStatus;
  role: UserRole;
  // true only for a scaffoldingOperative an administrator made an inspector
  isInspector: boolean;
  createdAt: string;
  updatedAt: string;
  // null for administrator, director, accounts and wallboard
  companyDetails: UserCompany | null;
}

// ============================================================================
// API 2: POST /api/v1/auth/signin (Sign in)
// ============================================================================

// Send exactly one of these four bodies. role must be the account's own role,
// otherwise the sign-in fails like a wrong credential (401).

// Office roles: email + password
export interface OfficeSigninRequestBody {
  role:
    | "administrator"
    | "director"
    | "roofingPlanner"
    | "scaffOpsController"
    | "accounts";
  email: string;
  password: string;
}

// Roofing tablet: the gang code, then the leader's employee ID and PIN (each
// exactly 4 digits). Only the gang's leader (or the person covering the leader)
// can sign in. A roofingOperative cannot use the field body below
export interface RoofingTabletSigninRequestBody {
  role: "roofingOperative";
  gangCode: string;
  employeeId: string;
  pin: string;
}

// Field roles: employee ID + PIN, each exactly 4 digits
export interface FieldSigninRequestBody {
  role: "scaffoldingOperative" | "opsLeaderPreSurveys";
  employeeId: string;
  pin: string;
}

// Wallboard: access code only
export interface WallboardSigninRequestBody {
  role: "wallboard";
  accessCode: string;
}

export type SigninRequestBody =
  | OfficeSigninRequestBody
  | RoofingTabletSigninRequestBody
  | FieldSigninRequestBody
  | WallboardSigninRequestBody;

// The gang a roofing tablet session acts for
export interface AuthGang {
  _id: string;
  gangCode: string;
  type: "roofing" | "scaffolding";
  status: "active" | "inactive";
}

export interface SigninResponseData {
  // The tokens are set as httpOnly cookies (accessToken, refreshToken), not returned here
  user: OwnUser;
  // null except for the roofing tablet sign-in
  gang: AuthGang | null;
  // true when the user leads that gang today (as the leader or the cover)
  isGangLeader: boolean;
}

export type SigninResponse =
  | SuccessApiResponse<SigninResponseData, "Signed in successfully">
  | ApiErrorResponse;

// ============================================================================
// API 3: POST /api/v1/auth/rotate-token (Rotate the tokens)
// ============================================================================

// No request body. The refresh token is read from the refreshToken cookie, and
// the new tokens are set as cookies, not returned in data.
export type RotateTokenResponse =
  SuccessApiResponse<null, "Tokens rotated successfully"> | ApiErrorResponse;

// ============================================================================
// API 4: POST /api/v1/auth/logout (Log out)
// ============================================================================

// No request body. The refresh token is read from the refreshToken cookie and
// revoked, and both cookies are cleared. Always 200 unless the request is
// blocked before it (origin check or rate limit).
export type LogoutResponse =
  SuccessApiResponse<null, "Logged out successfully"> | ApiErrorResponse;

// ============================================================================
// API 5: GET /api/v1/auth/me (Current user)
// ============================================================================

// No request body or parameters. Needs the accessToken cookie.
export interface GetMeResponseData {
  user: OwnUser;
  // The gang of the session, null when it has none
  gang: AuthGang | null;
  // true when the user leads that gang today (as the leader or the cover)
  isGangLeader: boolean;
}

export type GetMeResponse =
  | SuccessApiResponse<GetMeResponseData, "Current user retrieved successfully">
  | ApiErrorResponse;

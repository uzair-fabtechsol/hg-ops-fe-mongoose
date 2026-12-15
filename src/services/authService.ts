// IMPORTS
import { axiosClient } from "@/lib/axios";
import type {
  AdminSignupRequestBody,
  AdminSignupResponse,
  GetMeResponse,
  LogoutResponse,
  RotateTokenResponse,
  SigninRequestBody,
  SigninResponse,
} from "@/response-types/authResponseType";

// TYPES
// Axios throws on an error status, so a request that returns always has the success shape
type Success<Response> = Extract<Response, { status: "success" }>;

// NOTE: POST /auth/signup/admin
// FUNCTION
export const signupAdmin = async (body: AdminSignupRequestBody) => {
  const response = await axiosClient.post<Success<AdminSignupResponse>>(
    "/auth/signup/admin",
    body,
  );

  return response.data;
};

// NOTE: POST /auth/signin. The tokens arrive as cookies, not in the response body.
// FUNCTION
export const signin = async (body: SigninRequestBody) => {
  const response = await axiosClient.post<Success<SigninResponse>>(
    "/auth/signin",
    body,
  );

  return response.data;
};

// NOTE: POST /auth/rotate-token. A refresh token works once, so never run this twice at the same time.
// FUNCTION
export const rotateToken = async () => {
  const response =
    await axiosClient.post<Success<RotateTokenResponse>>("/auth/rotate-token");

  return response.data;
};

// NOTE: POST /auth/logout
// FUNCTION
export const logout = async () => {
  const response =
    await axiosClient.post<Success<LogoutResponse>>("/auth/logout");

  return response.data;
};

// NOTE: GET /auth/me. The signed-in user with their company, for any role.
// FUNCTION
export const getMe = async () => {
  const response = await axiosClient.get<Success<GetMeResponse>>("/auth/me");

  return response.data;
};

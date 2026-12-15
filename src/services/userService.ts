// IMPORTS
import { axiosClient } from "@/lib/axios";
import type {
  CreateUserRequestBody,
  CreateUserResponse,
  DeleteUserResponse,
  GetUserDetailsResponse,
  GetUsersQueryParams,
  GetUsersResponse,
  GetUsersStatsOverviewResponse,
  UpdateUserAccountStatusRequestBody,
  UpdateUserAccountStatusResponse,
  UpdateUserHourlyRateRequestBody,
  UpdateUserHourlyRateResponse,
  UpdateUserInspectorStatusRequestBody,
  UpdateUserInspectorStatusResponse,
  UpdateUserRequestBody,
  UpdateUserResponse,
} from "@/response-types/userResponseType";

// TYPES
// Axios throws on an error status, so a request that returns always has the success shape
type Success<Response> = Extract<Response, { status: "success" }>;

// A change to one user: which user, and what to send
type UserUpdate<Body> = {
  userId: string;
  body: Body;
};

// NOTE: POST /users. A field user's PIN and the wallboard access code are returned only here.
// FUNCTION
export const createUser = async (body: CreateUserRequestBody) => {
  const response = await axiosClient.post<Success<CreateUserResponse>>(
    "/users",
    body,
  );

  return response.data;
};

// NOTE: GET /users. Axios leaves out the query values that are undefined.
// FUNCTION
export const getUsers = async (query: GetUsersQueryParams) => {
  const response = await axiosClient.get<Success<GetUsersResponse>>("/users", {
    params: query,
  });

  return response.data;
};

// NOTE: GET /users/stats/overview. User counts across all companies and roles.
// FUNCTION
export const getUsersStatsOverview = async () => {
  const response = await axiosClient.get<
    Success<GetUsersStatsOverviewResponse>
  >("/users/stats/overview");

  return response.data;
};

// NOTE: GET /users/:id. One user with their company.
// FUNCTION
export const getUserDetails = async (userId: string) => {
  const response = await axiosClient.get<Success<GetUserDetailsResponse>>(
    `/users/${userId}`,
  );

  return response.data;
};

// NOTE: PATCH /users/:id/account-status
// FUNCTION
export const updateUserAccountStatus = async ({
  userId,
  body,
}: UserUpdate<UpdateUserAccountStatusRequestBody>) => {
  const response = await axiosClient.patch<
    Success<UpdateUserAccountStatusResponse>
  >(`/users/${userId}/account-status`, body);

  return response.data;
};

// NOTE: PATCH /users/:id/hourly-rate. The rate is sent in pounds and returned in pence.
// FUNCTION
export const updateUserHourlyRate = async ({
  userId,
  body,
}: UserUpdate<UpdateUserHourlyRateRequestBody>) => {
  const response = await axiosClient.patch<
    Success<UpdateUserHourlyRateResponse>
  >(`/users/${userId}/hourly-rate`, body);

  return response.data;
};

// NOTE: PATCH /users/:id/inspector-status
// FUNCTION
export const updateUserInspectorStatus = async ({
  userId,
  body,
}: UserUpdate<UpdateUserInspectorStatusRequestBody>) => {
  const response = await axiosClient.patch<
    Success<UpdateUserInspectorStatusResponse>
  >(`/users/${userId}/inspector-status`, body);

  return response.data;
};

// NOTE: PATCH /users/:id. Changes the name, email or company, never the role.
// FUNCTION
export const updateUser = async ({
  userId,
  body,
}: UserUpdate<UpdateUserRequestBody>) => {
  const response = await axiosClient.patch<Success<UpdateUserResponse>>(
    `/users/${userId}`,
    body,
  );

  return response.data;
};

// NOTE: DELETE /users/:id
// FUNCTION
export const deleteUser = async (userId: string) => {
  const response = await axiosClient.delete<Success<DeleteUserResponse>>(
    `/users/${userId}`,
  );

  return response.data;
};

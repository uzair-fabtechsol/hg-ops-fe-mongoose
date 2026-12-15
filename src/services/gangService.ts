// IMPORTS
import { axiosClient } from "@/lib/axios";
import type {
  CreateGangRequestBody,
  CreateGangResponse,
  DeleteGangResponse,
  GetGangDetailsResponse,
  GetGangsQuery,
  GetGangsResponse,
  UpdateGangLeaderCoverRequestBody,
  UpdateGangLeaderCoverResponse,
  UpdateGangMemberCoverRequestBody,
  UpdateGangMemberCoverResponse,
  UpdateGangRequestBody,
  UpdateGangResponse,
} from "@/response-types/gangResponseType";

// TYPES
// Axios throws on an error status, so a request that returns always has the success shape
type Success<Response> = Extract<Response, { status: "success" }>;

// A change to one gang: which gang, and what to send
type GangUpdate = {
  gangId: string;
  body: UpdateGangRequestBody;
};

// NOTE: POST /gangs. Needs the saved gang setting of the same type.
// FUNCTION
export const createGang = async (body: CreateGangRequestBody) => {
  const response = await axiosClient.post<Success<CreateGangResponse>>(
    "/gangs",
    body,
  );

  return response.data;
};

// NOTE: GET /gangs. Axios leaves out the query values that are undefined.
// FUNCTION
export const getGangs = async (query: GetGangsQuery) => {
  const response = await axiosClient.get<Success<GetGangsResponse>>("/gangs", {
    params: query,
  });

  return response.data;
};

// NOTE: GET /gangs/:id
// FUNCTION
export const getGangDetails = async (gangId: string) => {
  const response = await axiosClient.get<Success<GetGangDetailsResponse>>(
    `/gangs/${gangId}`,
  );

  return response.data;
};

// NOTE: PATCH /gangs/:id/code-and-status. The body needs at least one field.
// FUNCTION
export const updateGang = async ({ gangId, body }: GangUpdate) => {
  const response = await axiosClient.patch<Success<UpdateGangResponse>>(
    `/gangs/${gangId}/code-and-status`,
    body,
  );

  return response.data;
};

// NOTE: PATCH /gangs/:id/leader-cover
// FUNCTION
export const updateGangLeaderCover = async ({
  gangId,
  body,
}: {
  gangId: string;
  body: UpdateGangLeaderCoverRequestBody;
}) => {
  const response = await axiosClient.patch<
    Success<UpdateGangLeaderCoverResponse>
  >(`/gangs/${gangId}/leader-cover`, body);

  return response.data;
};

// NOTE: PATCH /gangs/:id/member-cover/:memberId
// FUNCTION
export const updateGangMemberCover = async ({
  gangId,
  memberId,
  body,
}: {
  gangId: string;
  memberId: string;
  body: UpdateGangMemberCoverRequestBody;
}) => {
  const response = await axiosClient.patch<
    Success<UpdateGangMemberCoverResponse>
  >(`/gangs/${gangId}/member-cover/${memberId}`, body);

  return response.data;
};

// NOTE: DELETE /gangs/:id
// FUNCTION
export const deleteGang = async (gangId: string) => {
  const response = await axiosClient.delete<Success<DeleteGangResponse>>(
    `/gangs/${gangId}`,
  );

  return response.data;
};

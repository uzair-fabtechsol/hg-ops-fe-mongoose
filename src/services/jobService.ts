// IMPORTS
import { axiosClient } from "@/lib/axios";
import type {
  AssignGangToJobRequestBody,
  AssignGangToJobResponse,
  CreateJobRequestBody,
  CreateJobResponse,
  DeleteJobResponse,
  GetJobDetailsResponse,
  GetGangJobStatsResponse,
  GetJobStatsResponse,
  GetJobsQueryParams,
  GetJobsResponse,
  GetTodayJobsQueryParams,
  GetTodayJobsResponse,
  ReassignJobGangRequestBody,
  ReassignJobGangResponse,
  UnassignJobGangResponse,
  UpdateJobRequestBody,
  UpdateJobResponse,
} from "@/response-types/jobResponseType";

// TYPES
// Axios throws on an error status, so a request that returns always has the success shape
type Success<Response> = Extract<Response, { status: "success" }>;

// NOTE: POST /jobs
// FUNCTION
export const createJob = async (body: CreateJobRequestBody) => {
  const response = await axiosClient.post<Success<CreateJobResponse>>(
    "/jobs",
    body,
  );

  return response.data;
};

// NOTE: GET /jobs. Axios leaves out the query values that are undefined.
// FUNCTION
export const getJobs = async (query: GetJobsQueryParams) => {
  const response = await axiosClient.get<Success<GetJobsResponse>>("/jobs", {
    params: query,
  });

  return response.data;
};

// NOTE: GET /jobs/:id
// FUNCTION
export const getJobDetails = async (jobId: string) => {
  const response = await axiosClient.get<Success<GetJobDetailsResponse>>(
    `/jobs/${jobId}`,
  );

  return response.data;
};

// NOTE: POST /jobs/:id/assignments
// FUNCTION
export const assignGangToJob = async ({
  jobId,
  body,
}: {
  jobId: string;
  body: AssignGangToJobRequestBody;
}) => {
  const response = await axiosClient.post<Success<AssignGangToJobResponse>>(
    `/jobs/${jobId}/assignments`,
    body,
  );

  return response.data;
};

// NOTE: PATCH /jobs/:id/assignments. Moves an allocated job to another gang.
// FUNCTION
export const reassignJobGang = async ({
  jobId,
  body,
}: {
  jobId: string;
  body: ReassignJobGangRequestBody;
}) => {
  const response = await axiosClient.patch<Success<ReassignJobGangResponse>>(
    `/jobs/${jobId}/assignments`,
    body,
  );

  return response.data;
};

// NOTE: DELETE /jobs/:id/assignments. Takes an allocated job off its gang.
// FUNCTION
export const unassignJobGang = async (jobId: string) => {
  const response = await axiosClient.delete<Success<UnassignJobGangResponse>>(
    `/jobs/${jobId}/assignments`,
  );

  return response.data;
};

// NOTE: PATCH /jobs/:id. The body needs at least one field.
// FUNCTION
export const updateJob = async ({
  jobId,
  body,
}: {
  jobId: string;
  body: UpdateJobRequestBody;
}) => {
  const response = await axiosClient.patch<Success<UpdateJobResponse>>(
    `/jobs/${jobId}`,
    body,
  );

  return response.data;
};

// NOTE: DELETE /jobs/:id
// FUNCTION
export const deleteJob = async (jobId: string) => {
  const response = await axiosClient.delete<Success<DeleteJobResponse>>(
    `/jobs/${jobId}`,
  );

  return response.data;
};

// NOTE: GET /jobs/stats/overview
// FUNCTION
export const getJobStats = async () => {
  const response = await axiosClient.get<Success<GetJobStatsResponse>>(
    "/jobs/stats/overview",
  );

  return response.data;
};

// NOTE: GET /jobs/today. Roofing operatives only, the gang is the signed-in operative's own.
// FUNCTION
export const getTodayJobs = async (query: GetTodayJobsQueryParams) => {
  const response = await axiosClient.get<Success<GetTodayJobsResponse>>(
    "/jobs/today",
    { params: query },
  );

  return response.data;
};

// NOTE: GET /jobs/stats/overview/:gangId. A roofing operative can only read the stats of their own gang.
// FUNCTION
export const getGangJobStats = async (gangId: string) => {
  const response = await axiosClient.get<Success<GetGangJobStatsResponse>>(
    `/jobs/stats/overview/${gangId}`,
  );

  return response.data;
};

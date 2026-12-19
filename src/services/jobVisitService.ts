// IMPORTS
import { axiosClient } from "@/lib/axios";
import type {
  CreateJobVisitRequestBody,
  CreateJobVisitResponse,
  DeleteJobVisitResponse,
  GetJobVisitResponse,
  ListJobVisitsQuery,
  ListJobVisitsResponse,
  PauseAllJobVisitTimersResponse,
  PauseJobVisitTimerRequestBody,
  PauseJobVisitTimerResponse,
  ResumeJobVisitTimerResponse,
  StartAllJobVisitTimersResponse,
  StartJobVisitTimerResponse,
  StopAllJobVisitTimersResponse,
  StopJobVisitTimerResponse,
  UpdateJobVisitRequestBody,
  UpdateJobVisitResponse,
} from "@/response-types/jobVisitResponseType";

// TYPES
// Axios throws on an error status, so a request that returns always has the success shape
type Success<Response> = Extract<Response, { status: "success" }>;

// NOTE: POST /job-visits
// FUNCTION
export const createJobVisit = async (body: CreateJobVisitRequestBody) => {
  const response = await axiosClient.post<Success<CreateJobVisitResponse>>(
    "/job-visits",
    body,
  );

  return response.data;
};

// NOTE: GET /job-visits. Axios leaves out the query values that are undefined.
// FUNCTION
export const getJobVisits = async (query: ListJobVisitsQuery) => {
  const response = await axiosClient.get<Success<ListJobVisitsResponse>>(
    "/job-visits",
    { params: query },
  );

  return response.data;
};

// NOTE: GET /job-visits/:id
// FUNCTION
export const getJobVisitDetails = async (jobVisitId: string) => {
  const response = await axiosClient.get<Success<GetJobVisitResponse>>(
    `/job-visits/${jobVisitId}`,
  );

  return response.data;
};

// NOTE: DELETE /job-visits/:id
// FUNCTION
export const deleteJobVisit = async (jobVisitId: string) => {
  const response = await axiosClient.delete<Success<DeleteJobVisitResponse>>(
    `/job-visits/${jobVisitId}`,
  );

  return response.data;
};

// NOTE: PATCH /job-visits/:id
// FUNCTION
export const updateJobVisit = async ({
  jobVisitId,
  body,
}: {
  jobVisitId: string;
  body: UpdateJobVisitRequestBody;
}) => {
  const response = await axiosClient.patch<Success<UpdateJobVisitResponse>>(
    `/job-visits/${jobVisitId}`,
    body,
  );

  return response.data;
};

// NOTE: POST /job-visits/:id/timers/:userId/start. Only the leader of the visit's gang can call it.
// FUNCTION
export const startJobVisitTimer = async ({
  jobVisitId,
  userId,
}: {
  jobVisitId: string;
  userId: string;
}) => {
  const response = await axiosClient.post<Success<StartJobVisitTimerResponse>>(
    `/job-visits/${jobVisitId}/timers/${userId}/start`,
  );

  return response.data;
};

// NOTE: POST /job-visits/:id/timers/:userId/pause. A reason is required.
// FUNCTION
export const pauseJobVisitTimer = async ({
  jobVisitId,
  userId,
  ...body
}: PauseJobVisitTimerRequestBody & { jobVisitId: string; userId: string }) => {
  const response = await axiosClient.post<Success<PauseJobVisitTimerResponse>>(
    `/job-visits/${jobVisitId}/timers/${userId}/pause`,
    body,
  );

  return response.data;
};

// NOTE: POST /job-visits/:id/timers/:userId/resume
// FUNCTION
export const resumeJobVisitTimer = async ({
  jobVisitId,
  userId,
}: {
  jobVisitId: string;
  userId: string;
}) => {
  const response = await axiosClient.post<Success<ResumeJobVisitTimerResponse>>(
    `/job-visits/${jobVisitId}/timers/${userId}/resume`,
  );

  return response.data;
};

// NOTE: POST /job-visits/:id/timers/:userId/stop
// FUNCTION
export const stopJobVisitTimer = async ({
  jobVisitId,
  userId,
}: {
  jobVisitId: string;
  userId: string;
}) => {
  const response = await axiosClient.post<Success<StopJobVisitTimerResponse>>(
    `/job-visits/${jobVisitId}/timers/${userId}/stop`,
  );

  return response.data;
};

// NOTE: POST /job-visits/:id/timers/start. Starts everyone who has no timer yet.
// FUNCTION
export const startAllJobVisitTimers = async (jobVisitId: string) => {
  const response = await axiosClient.post<
    Success<StartAllJobVisitTimersResponse>
  >(`/job-visits/${jobVisitId}/timers/start`);

  return response.data;
};

// NOTE: POST /job-visits/:id/timers/pause. Pauses every running timer, with one reason.
// FUNCTION
export const pauseAllJobVisitTimers = async ({
  jobVisitId,
  ...body
}: PauseJobVisitTimerRequestBody & { jobVisitId: string }) => {
  const response = await axiosClient.post<
    Success<PauseAllJobVisitTimersResponse>
  >(`/job-visits/${jobVisitId}/timers/pause`, body);

  return response.data;
};

// NOTE: POST /job-visits/:id/timers/stop. Stops every timer that is not stopped.
// FUNCTION
export const stopAllJobVisitTimers = async (jobVisitId: string) => {
  const response = await axiosClient.post<
    Success<StopAllJobVisitTimersResponse>
  >(`/job-visits/${jobVisitId}/timers/stop`);

  return response.data;
};

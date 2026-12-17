// IMPORTS
import { axiosClient } from "@/lib/axios";
import type {
  CreateJobVisitRequestBody,
  CreateJobVisitResponse,
  DeleteJobVisitResponse,
  GetJobVisitResponse,
  ListJobVisitsQuery,
  ListJobVisitsResponse,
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

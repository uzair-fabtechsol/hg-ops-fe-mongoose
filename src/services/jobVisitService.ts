// IMPORTS
import { axiosClient } from "@/lib/axios";
import type {
  CreateJobVisitRequestBody,
  CreateJobVisitResponse,
  ListJobVisitsQuery,
  ListJobVisitsResponse,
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

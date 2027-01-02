// IMPORTS
import axios from "axios";

import { axiosClient } from "@/lib/axios";
import type {
  AnswerJobVisitRiskAssessmentRequestBody,
  ApproveJobVisitTimeSheetRequestBody,
  ApproveJobVisitTimeSheetResponse,
  CreateJobVisitAfterPhotosRequestBody,
  CreateJobVisitAfterPhotosResponse,
  CreateJobVisitAfterPhotoUploadUrlsRequestBody,
  CreateJobVisitAfterPhotoUploadUrlsResponse,
  DeleteJobVisitAfterPhotosRequestBody,
  DeleteJobVisitAfterPhotosResponse,
  GetJobVisitAfterPhotosResponse,
  CreateJobVisitBeforePhotosRequestBody,
  CreateJobVisitSummaryRequestBody,
  CreateJobVisitSummaryResponse,
  DeleteJobVisitSummaryResponse,
  UpdateJobVisitSummaryRequestBody,
  UpdateJobVisitSummaryResponse,
  CreateJobVisitBeforePhotosResponse,
  CreateJobVisitBeforePhotoUploadUrlsRequestBody,
  CreateJobVisitBeforePhotoUploadUrlsResponse,
  CreateJobVisitBrandedPdfUploadUrlResponse,
  CreateJobVisitCustomMethodStatementRequestBody,
  CreateJobVisitCustomRiskAssessmentRequestBody,
  CreateJobVisitLeaderNoteImageUploadUrlsRequestBody,
  CreateJobVisitLeaderNoteImageUploadUrlsResponse,
  CreateJobVisitLeaderNoteRequestBody,
  CreateJobVisitResponse,
  CreateJobVisitRiskAssessmentPhotoUploadUrlsRequestBody,
  CreateJobVisitRiskAssessmentPhotoUploadUrlsResponse,
  CreateJobVisitVariationImageUploadUrlsRequestBody,
  CreateJobVisitVariationImageUploadUrlsResponse,
  CreateJobVisitVariationRequestBody,
  CreateJobVisitVariationResponse,
  UpdateJobVisitVariationRequestBody,
  UpdateJobVisitVariationResponse,
  DeleteJobVisitVariationResponse,
  CreateJobVisitVariationRejectionProofUploadUrlsRequestBody,
  CreateJobVisitVariationRejectionProofUploadUrlsResponse,
  RejectJobVisitVariationRequestBody,
  RejectJobVisitVariationResponse,
  SubmitJobVisitVariationInConnectResponse,
  CreateJobVisitVariationApprovalProofUploadUrlsRequestBody,
  CreateJobVisitVariationApprovalProofUploadUrlsResponse,
  ApproveJobVisitVariationRequestBody,
  ApproveJobVisitVariationResponse,
  UpdateJobVisitVariationPriceRequestBody,
  UpdateJobVisitVariationPriceResponse,
  CreateJobVisitVariationPdfUploadUrlResponse,
  SubmitJobVisitVariationPdfRequestBody,
  SubmitJobVisitVariationPdfResponse,
  DeleteJobVisitBeforePhotosRequestBody,
  DeleteJobVisitBeforePhotosResponse,
  DeleteJobVisitResponse,
  GetJobVisitBeforePhotosResponse,
  GetJobVisitResponse,
  GetJobVisitHistoriesQueryParams,
  GetJobVisitHistoriesResponse,
  GetJobVisitVariationsQuery,
  ListAllJobVisitVariationsResponse,
  GetJobVisitVariationsResponse,
  GetJobVisitsStatsOverviewResponse,
  GetJobVisitStatsOverviewResponse,
  GetJobVisitBrandedPdfResponse,
  UnblockJobVisitResponse,
  JobVisitTimerResponseData,
  ListJobVisitsQuery,
  ListJobVisitsResponse,
  PauseAllJobVisitTimersResponse,
  PauseJobVisitTimerRequestBody,
  PauseJobVisitTimerResponse,
  ResumeAllJobVisitTimersResponse,
  ResumeJobVisitTimerResponse,
  StartAllJobVisitTimersResponse,
  StopJobVisitTimerLeftEarlyResponse,
  UpdateJobVisitCustomMethodStatementRequestBody,
  UpdateJobVisitCustomRiskAssessmentRequestBody,
  UpdateJobVisitLeaderNoteRequestBody,
  UpdateJobVisitRequestBody,
  UpdateJobVisitRiskAssessmentAnswerRequestBody,
  UpdateJobVisitResponse,
  SuccessApiResponse,
  GetJobVisitAvailableSorLinesQueryParams,
  GetJobVisitAvailableSorLinesResponse,
  AddJobVisitSorLinesRequestBody,
  AddJobVisitSorLinesResponse,
  ChangeJobVisitStatusRequestBody,
  ChangeJobVisitStatusResponse,
  ChangeJobVisitTimesRequestBody,
  ChangeJobVisitTimesResponse,
  CompleteJobVisitRequestBody,
  CompleteJobVisitResponse,
  SubmitJobVisitBrandedPdfRequestBody,
  SubmitJobVisitBrandedPdfResponse,
  RescheduleJobVisitRequestBody,
  RescheduleJobVisitResponse,
  GetJobVisitSorLinesQueryParams,
  GetJobVisitSorLinesResponse,
  UpdateJobVisitSorLineRequestBody,
  UpdateJobVisitSorLineResponse,
  SubmitJobVisitFieldArrivalResponseData,
  RequestJobVisitScaffoldingResponse,
} from "@/response-types/jobVisitResponseType";

import type {
  CreateVariationVisitRequestBody,
  ListAllJobVisitVariationsQuery,
  VariationRequiresNewVisitRequestBody,
  VariationRequiresNewVisitResponse,
} from "@/types/planner";

// TYPES
// Axios throws on an error status, so a request that returns always has the success shape
type Success<Response> = Extract<Response, { status: "success" }>;

type GetJobVisitBeforePhotosQuery = { page?: number; limit?: number };
type GetJobVisitAfterPhotosQuery = { page?: number; limit?: number };

// CONSTANTS
// A photo goes straight to S3 and can be large, so it gets more time than a normal request
const PHOTO_UPLOAD_TIMEOUT_MS = 120_000;

// NOTE: POST /job-visits
// FUNCTION
export const createJobVisit = async (body: CreateVariationVisitRequestBody) => {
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

// NOTE: POST /job-visits/:id/timers/:userId/left-early. Stops one member's timer for good.
// FUNCTION
export const stopJobVisitTimerLeftEarly = async ({
  jobVisitId,
  userId,
}: {
  jobVisitId: string;
  userId: string;
}) => {
  const response = await axiosClient.post<
    Success<StopJobVisitTimerLeftEarlyResponse>
  >(`/job-visits/${jobVisitId}/timers/${userId}/left-early`);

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

// NOTE: POST /job-visits/:id/arrived-at-field. Allowed once, on an ongoing visit. No work can be recorded before it.
// FUNCTION
export const submitJobVisitFieldArrival = async (jobVisitId: string) => {
  const response = await axiosClient.post<
    SuccessApiResponse<
      SubmitJobVisitFieldArrivalResponseData,
      "Arrival at the field submitted successfully"
    >
  >(`/job-visits/${jobVisitId}/arrived-at-field`);

  return response.data;
};

// NOTE: POST /job-visits/:id/scaffolding-request. Allowed once, on a planned or ongoing visit. No timer changes.
// FUNCTION
export const requestJobVisitScaffolding = async (jobVisitId: string) => {
  const response = await axiosClient.post<
    Success<RequestJobVisitScaffoldingResponse>
  >(`/job-visits/${jobVisitId}/scaffolding-request`);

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

// NOTE: POST /job-visits/:id/timers/resume. Resumes every paused timer.
// FUNCTION
export const resumeAllJobVisitTimers = async (jobVisitId: string) => {
  const response = await axiosClient.post<
    Success<ResumeAllJobVisitTimersResponse>
  >(`/job-visits/${jobVisitId}/timers/resume`);

  return response.data;
};

// NOTE: PATCH /job-visits/:id/risk-assessments/:riskAssessmentId. The leader answers one question.
// FUNCTION
export const answerJobVisitRiskAssessment = async ({
  jobVisitId,
  riskAssessmentId,
  ...body
}: AnswerJobVisitRiskAssessmentRequestBody & {
  jobVisitId: string;
  riskAssessmentId: string;
}) => {
  const response = await axiosClient.patch<
    SuccessApiResponse<
      JobVisitTimerResponseData,
      "Job visit risk assessment answered successfully"
    >
  >(`/job-visits/${jobVisitId}/risk-assessments/${riskAssessmentId}`, body);

  return response.data;
};

// NOTE: PATCH /job-visits/:id/risk-assessments/:riskAssessmentId/answer. Only for a question that is already answered. photos is the complete list afterwards: the URLs to keep, as received, plus the keys of new uploads.
// FUNCTION
export const updateJobVisitRiskAssessmentAnswer = async ({
  jobVisitId,
  riskAssessmentId,
  ...body
}: UpdateJobVisitRiskAssessmentAnswerRequestBody & {
  jobVisitId: string;
  riskAssessmentId: string;
}) => {
  const response = await axiosClient.patch<
    SuccessApiResponse<
      JobVisitTimerResponseData,
      "Job visit risk assessment answer updated successfully"
    >
  >(
    `/job-visits/${jobVisitId}/risk-assessments/${riskAssessmentId}/answer`,
    body,
  );

  return response.data;
};

// NOTE: POST /job-visits/:id/risk-assessments/:riskAssessmentId/photo-upload-urls. One upload URL and key per photo, in the order asked.
// FUNCTION
export const createJobVisitRiskAssessmentPhotoUploadUrls = async ({
  jobVisitId,
  riskAssessmentId,
  ...body
}: CreateJobVisitRiskAssessmentPhotoUploadUrlsRequestBody & {
  jobVisitId: string;
  riskAssessmentId: string;
}) => {
  const response = await axiosClient.post<
    Success<CreateJobVisitRiskAssessmentPhotoUploadUrlsResponse>
  >(
    `/job-visits/${jobVisitId}/risk-assessments/${riskAssessmentId}/photo-upload-urls`,
    body,
  );

  return response.data;
};

// NOTE: the file goes straight to S3 with PUT. It uses plain axios, not axiosClient: S3 must get no cookie, no base URL and no token refresh. The Content-Type must be the one asked for.
// FUNCTION
export const uploadPhotoToS3 = async (uploadUrl: string, file: File) => {
  await axios.put(uploadUrl, file, {
    headers: { "Content-Type": file.type },
    timeout: PHOTO_UPLOAD_TIMEOUT_MS,
  });
};

// Gets the upload URLs, uploads every photo, and returns their keys in the order of the files. The keys are what the answer API takes.
// FUNCTION
export const uploadJobVisitRiskAssessmentPhotos = async ({
  jobVisitId,
  riskAssessmentId,
  photos,
}: {
  jobVisitId: string;
  riskAssessmentId: string;
  photos: File[];
}) => {
  const response = await createJobVisitRiskAssessmentPhotoUploadUrls({
    jobVisitId,
    riskAssessmentId,
    // NOTE: the answer form already refused any type other than JPEG and PNG
    photos: photos.map((photo) => ({
      contentType: photo.type as "image/jpeg" | "image/png",
    })),
  });
  const { photoUploadUrls } = response.data;

  await Promise.all(
    photoUploadUrls.map(({ uploadUrl }, index) =>
      uploadPhotoToS3(uploadUrl, photos[index]),
    ),
  );

  return photoUploadUrls.map(({ key }) => key);
};

// NOTE: POST /job-visits/:id/custom-risk-assessments. Adds a question to this visit only. It starts unanswered.
// FUNCTION
export const createJobVisitCustomRiskAssessment = async ({
  jobVisitId,
  ...body
}: CreateJobVisitCustomRiskAssessmentRequestBody & { jobVisitId: string }) => {
  const response = await axiosClient.post<
    SuccessApiResponse<
      JobVisitTimerResponseData,
      "Job visit risk assessment added successfully"
    >
  >(`/job-visits/${jobVisitId}/custom-risk-assessments`, body);

  return response.data;
};

// NOTE: POST /job-visits/:id/custom-method-statements. Adds a step to this visit only, after the last step.
// FUNCTION
export const createJobVisitCustomMethodStatement = async ({
  jobVisitId,
  ...body
}: CreateJobVisitCustomMethodStatementRequestBody & { jobVisitId: string }) => {
  const response = await axiosClient.post<
    SuccessApiResponse<
      JobVisitTimerResponseData,
      "Job visit method statement added successfully"
    >
  >(`/job-visits/${jobVisitId}/custom-method-statements`, body);

  return response.data;
};

// NOTE: PATCH /job-visits/:id/custom-risk-assessments/:riskAssessmentId. Only a question added to this visit that is not answered yet. helpText null clears it.
// FUNCTION
export const updateJobVisitCustomRiskAssessment = async ({
  jobVisitId,
  riskAssessmentId,
  ...body
}: UpdateJobVisitCustomRiskAssessmentRequestBody & {
  jobVisitId: string;
  riskAssessmentId: string;
}) => {
  const response = await axiosClient.patch<
    SuccessApiResponse<
      JobVisitTimerResponseData,
      "Job visit risk assessment changed successfully"
    >
  >(
    `/job-visits/${jobVisitId}/custom-risk-assessments/${riskAssessmentId}`,
    body,
  );

  return response.data;
};

// NOTE: DELETE /job-visits/:id/custom-risk-assessments/:riskAssessmentId. Only a question added to this visit that is not answered yet.
// FUNCTION
export const deleteJobVisitCustomRiskAssessment = async ({
  jobVisitId,
  riskAssessmentId,
}: {
  jobVisitId: string;
  riskAssessmentId: string;
}) => {
  const response = await axiosClient.delete<
    SuccessApiResponse<
      JobVisitTimerResponseData,
      "Job visit risk assessment deleted successfully"
    >
  >(`/job-visits/${jobVisitId}/custom-risk-assessments/${riskAssessmentId}`);

  return response.data;
};

// NOTE: PATCH /job-visits/:id/custom-method-statements/:methodStatementId. Only a step added to this visit. description null clears it.
// FUNCTION
export const updateJobVisitCustomMethodStatement = async ({
  jobVisitId,
  methodStatementId,
  ...body
}: UpdateJobVisitCustomMethodStatementRequestBody & {
  jobVisitId: string;
  methodStatementId: string;
}) => {
  const response = await axiosClient.patch<
    SuccessApiResponse<
      JobVisitTimerResponseData,
      "Job visit method statement changed successfully"
    >
  >(
    `/job-visits/${jobVisitId}/custom-method-statements/${methodStatementId}`,
    body,
  );

  return response.data;
};

// NOTE: DELETE /job-visits/:id/custom-method-statements/:methodStatementId. Only a step added to this visit.
// FUNCTION
export const deleteJobVisitCustomMethodStatement = async ({
  jobVisitId,
  methodStatementId,
}: {
  jobVisitId: string;
  methodStatementId: string;
}) => {
  const response = await axiosClient.delete<
    SuccessApiResponse<
      JobVisitTimerResponseData,
      "Job visit method statement deleted successfully"
    >
  >(`/job-visits/${jobVisitId}/custom-method-statements/${methodStatementId}`);

  return response.data;
};

// NOTE: POST /job-visits/:id/leader-notes/image-upload-urls. One upload URL and key per image, in the order asked.
// FUNCTION
export const createJobVisitLeaderNoteImageUploadUrls = async ({
  jobVisitId,
  ...body
}: CreateJobVisitLeaderNoteImageUploadUrlsRequestBody & {
  jobVisitId: string;
}) => {
  const response = await axiosClient.post<
    Success<CreateJobVisitLeaderNoteImageUploadUrlsResponse>
  >(`/job-visits/${jobVisitId}/leader-notes/image-upload-urls`, body);

  return response.data;
};

// Gets the upload URLs, uploads every image, and returns their keys in the order of the files. The keys are what the note APIs take.
// FUNCTION
export const uploadJobVisitLeaderNoteImages = async ({
  jobVisitId,
  images,
}: {
  jobVisitId: string;
  images: File[];
}) => {
  const response = await createJobVisitLeaderNoteImageUploadUrls({
    jobVisitId,
    // NOTE: the note form already refused any type other than JPEG and PNG
    images: images.map((image) => ({
      contentType: image.type as "image/jpeg" | "image/png",
    })),
  });
  const { imageUploadUrls } = response.data;

  await Promise.all(
    imageUploadUrls.map(({ uploadUrl }, index) =>
      uploadPhotoToS3(uploadUrl, images[index]),
    ),
  );

  return imageUploadUrls.map(({ key }) => key);
};

// NOTE: POST /job-visits/:id/variations/image-upload-urls. One upload URL and key per image, in the order asked.
// FUNCTION
export const createJobVisitVariationImageUploadUrls = async ({
  jobVisitId,
  ...body
}: CreateJobVisitVariationImageUploadUrlsRequestBody & {
  jobVisitId: string;
}) => {
  const response = await axiosClient.post<
    Success<CreateJobVisitVariationImageUploadUrlsResponse>
  >(`/job-visits/${jobVisitId}/variations/image-upload-urls`, body);

  return response.data;
};

// Gets the upload URLs, uploads every image, and returns their keys in the order of the files. The keys are what the variation API takes.
// FUNCTION
export const uploadJobVisitVariationImages = async ({
  jobVisitId,
  images,
}: {
  jobVisitId: string;
  images: File[];
}) => {
  const response = await createJobVisitVariationImageUploadUrls({
    jobVisitId,
    // NOTE: the variation form already refused any type other than JPEG and PNG
    images: images.map((image) => ({
      contentType: image.type as "image/jpeg" | "image/png",
    })),
  });
  const { imageUploadUrls } = response.data;

  await Promise.all(
    imageUploadUrls.map(({ uploadUrl }, index) =>
      uploadPhotoToS3(uploadUrl, images[index]),
    ),
  );

  return imageUploadUrls.map(({ key }) => key);
};

// NOTE: POST /job-visits/:id/variations. Adds one more variation, as a draft. The images are keys from the upload step.
// FUNCTION
export const createJobVisitVariation = async ({
  jobVisitId,
  ...body
}: CreateJobVisitVariationRequestBody & { jobVisitId: string }) => {
  const response = await axiosClient.post<
    Success<CreateJobVisitVariationResponse>
  >(`/job-visits/${jobVisitId}/variations`, body);

  return response.data;
};

// NOTE: PATCH /job-visits/:id/variations/:variationId. Draft only. images is the complete list the variation has afterwards.
// FUNCTION
export const updateJobVisitVariation = async ({
  jobVisitId,
  variationId,
  ...body
}: UpdateJobVisitVariationRequestBody & {
  jobVisitId: string;
  variationId: string;
}) => {
  const response = await axiosClient.patch<
    Success<UpdateJobVisitVariationResponse>
  >(`/job-visits/${jobVisitId}/variations/${variationId}`, body);

  return response.data;
};

// NOTE: DELETE /job-visits/:id/variations/:variationId. Draft only. The visit history keeps what was deleted.
// FUNCTION
export const deleteJobVisitVariation = async ({
  jobVisitId,
  variationId,
}: {
  jobVisitId: string;
  variationId: string;
}) => {
  const response = await axiosClient.delete<
    Success<DeleteJobVisitVariationResponse>
  >(`/job-visits/${jobVisitId}/variations/${variationId}`);

  return response.data;
};

// NOTE: POST /job-visits/:id/variations/:variationId/rejection-proofs/image-upload-urls. Planner only. One upload URL and key per image, in the order asked.
// FUNCTION
export const createJobVisitVariationRejectionProofUploadUrls = async ({
  jobVisitId,
  variationId,
  ...body
}: CreateJobVisitVariationRejectionProofUploadUrlsRequestBody & {
  jobVisitId: string;
  variationId: string;
}) => {
  const response = await axiosClient.post<
    Success<CreateJobVisitVariationRejectionProofUploadUrlsResponse>
  >(
    `/job-visits/${jobVisitId}/variations/${variationId}/rejection-proofs/image-upload-urls`,
    body,
  );

  return response.data;
};

// Gets the upload URLs, uploads every proof image, and returns their keys in the order of the files. The keys are what the reject API takes.
// FUNCTION
export const uploadJobVisitVariationRejectionProofs = async ({
  jobVisitId,
  variationId,
  images,
}: {
  jobVisitId: string;
  variationId: string;
  images: File[];
}) => {
  const response = await createJobVisitVariationRejectionProofUploadUrls({
    jobVisitId,
    variationId,
    // NOTE: the reject form already refused any type other than JPEG and PNG
    images: images.map((image) => ({
      contentType: image.type as "image/jpeg" | "image/png",
    })),
  });
  const { imageUploadUrls } = response.data;

  await Promise.all(
    imageUploadUrls.map(({ uploadUrl }, index) =>
      uploadPhotoToS3(uploadUrl, images[index]),
    ),
  );

  return imageUploadUrls.map(({ key }) => key);
};

// NOTE: POST /job-visits/:id/variations/:variationId/reject. Planner only. A rejection is final. The proofs are keys from the upload step.
// FUNCTION
export const rejectJobVisitVariation = async ({
  jobVisitId,
  variationId,
  ...body
}: RejectJobVisitVariationRequestBody & {
  jobVisitId: string;
  variationId: string;
}) => {
  const response = await axiosClient.post<
    Success<RejectJobVisitVariationResponse>
  >(`/job-visits/${jobVisitId}/variations/${variationId}/reject`, body);

  return response.data;
};

// NOTE: POST /job-visits/:id/leader-notes. The images are keys from the upload step, never URLs.
// FUNCTION
export const createJobVisitLeaderNote = async ({
  jobVisitId,
  ...body
}: CreateJobVisitLeaderNoteRequestBody & { jobVisitId: string }) => {
  const response = await axiosClient.post<
    SuccessApiResponse<
      JobVisitTimerResponseData,
      "Job visit leader note added successfully"
    >
  >(`/job-visits/${jobVisitId}/leader-notes`, body);

  return response.data;
};

// NOTE: PATCH /job-visits/:id/leader-notes/:leaderNoteId. images is the complete list the note has afterwards.
// FUNCTION
export const updateJobVisitLeaderNote = async ({
  jobVisitId,
  leaderNoteId,
  ...body
}: UpdateJobVisitLeaderNoteRequestBody & {
  jobVisitId: string;
  leaderNoteId: string;
}) => {
  const response = await axiosClient.patch<
    SuccessApiResponse<
      JobVisitTimerResponseData,
      "Job visit leader note changed successfully"
    >
  >(`/job-visits/${jobVisitId}/leader-notes/${leaderNoteId}`, body);

  return response.data;
};

// NOTE: DELETE /job-visits/:id/leader-notes/:leaderNoteId. The note and its images are deleted for good.
// FUNCTION
export const deleteJobVisitLeaderNote = async ({
  jobVisitId,
  leaderNoteId,
}: {
  jobVisitId: string;
  leaderNoteId: string;
}) => {
  const response = await axiosClient.delete<
    SuccessApiResponse<
      JobVisitTimerResponseData,
      "Job visit leader note deleted successfully"
    >
  >(`/job-visits/${jobVisitId}/leader-notes/${leaderNoteId}`);

  return response.data;
};

// NOTE: POST /job-visits/:id/before-photos/photo-upload-urls. One upload URL and key per photo, in the order asked.
// FUNCTION
export const createJobVisitBeforePhotoUploadUrls = async ({
  jobVisitId,
  ...body
}: CreateJobVisitBeforePhotoUploadUrlsRequestBody & { jobVisitId: string }) => {
  const response = await axiosClient.post<
    Success<CreateJobVisitBeforePhotoUploadUrlsResponse>
  >(`/job-visits/${jobVisitId}/before-photos/photo-upload-urls`, body);

  return response.data;
};

// Gets the upload URLs, uploads every photo, and returns their keys in the order of the files. The keys are what the add API takes.
// FUNCTION
export const uploadJobVisitBeforePhotos = async ({
  jobVisitId,
  photos,
}: {
  jobVisitId: string;
  photos: File[];
}) => {
  const response = await createJobVisitBeforePhotoUploadUrls({
    jobVisitId,
    // NOTE: the form already refused any type other than JPEG and PNG
    photos: photos.map((photo) => ({
      contentType: photo.type as "image/jpeg" | "image/png",
    })),
  });
  const { photoUploadUrls } = response.data;

  await Promise.all(
    photoUploadUrls.map(({ uploadUrl }, index) =>
      uploadPhotoToS3(uploadUrl, photos[index]),
    ),
  );

  return photoUploadUrls.map(({ key }) => key);
};

// NOTE: POST /job-visits/:id/before-photos. The photos are keys from the upload step, never URLs.
// FUNCTION
export const createJobVisitBeforePhotos = async ({
  jobVisitId,
  ...body
}: CreateJobVisitBeforePhotosRequestBody & { jobVisitId: string }) => {
  const response = await axiosClient.post<
    Success<CreateJobVisitBeforePhotosResponse>
  >(`/job-visits/${jobVisitId}/before-photos`, body);

  return response.data;
};

// NOTE: GET /job-visits/:id/before-photos. The photos are presigned URLs that expire after 5 minutes.
// FUNCTION
export const getJobVisitBeforePhotos = async ({
  jobVisitId,
  ...params
}: { jobVisitId: string } & GetJobVisitBeforePhotosQuery) => {
  const response = await axiosClient.get<
    Success<GetJobVisitBeforePhotosResponse>
  >(`/job-visits/${jobVisitId}/before-photos`, { params });

  return response.data;
};

// NOTE: DELETE /job-visits/:id/before-photos. The photos are the URLs exactly as the list returned them. The body goes in `data`, because Axios sends no body with DELETE otherwise. The files are deleted from S3 for good.
// FUNCTION
export const deleteJobVisitBeforePhotos = async ({
  jobVisitId,
  ...body
}: DeleteJobVisitBeforePhotosRequestBody & { jobVisitId: string }) => {
  const response = await axiosClient.delete<
    Success<DeleteJobVisitBeforePhotosResponse>
  >(`/job-visits/${jobVisitId}/before-photos`, { data: body });

  return response.data;
};

// NOTE: POST /job-visits/:id/after-photos/photo-upload-urls. One upload URL and key per photo, in the order asked.
// FUNCTION
export const createJobVisitAfterPhotoUploadUrls = async ({
  jobVisitId,
  ...body
}: CreateJobVisitAfterPhotoUploadUrlsRequestBody & { jobVisitId: string }) => {
  const response = await axiosClient.post<
    Success<CreateJobVisitAfterPhotoUploadUrlsResponse>
  >(`/job-visits/${jobVisitId}/after-photos/photo-upload-urls`, body);

  return response.data;
};

// Gets the upload URLs, uploads every photo, and returns their keys in the order of the files. The keys are what the add API takes.
// FUNCTION
export const uploadJobVisitAfterPhotos = async ({
  jobVisitId,
  photos,
}: {
  jobVisitId: string;
  photos: File[];
}) => {
  const response = await createJobVisitAfterPhotoUploadUrls({
    jobVisitId,
    // NOTE: the form already refused any type other than JPEG and PNG
    photos: photos.map((photo) => ({
      contentType: photo.type as "image/jpeg" | "image/png",
    })),
  });
  const { photoUploadUrls } = response.data;

  await Promise.all(
    photoUploadUrls.map(({ uploadUrl }, index) =>
      uploadPhotoToS3(uploadUrl, photos[index]),
    ),
  );

  return photoUploadUrls.map(({ key }) => key);
};

// NOTE: POST /job-visits/:id/after-photos. The photos are keys from the upload step, never URLs.
// FUNCTION
export const createJobVisitAfterPhotos = async ({
  jobVisitId,
  ...body
}: CreateJobVisitAfterPhotosRequestBody & { jobVisitId: string }) => {
  const response = await axiosClient.post<
    Success<CreateJobVisitAfterPhotosResponse>
  >(`/job-visits/${jobVisitId}/after-photos`, body);

  return response.data;
};

// NOTE: GET /job-visits/:id/after-photos. The photos are presigned URLs that expire after 5 minutes.
// FUNCTION
export const getJobVisitAfterPhotos = async ({
  jobVisitId,
  ...params
}: { jobVisitId: string } & GetJobVisitAfterPhotosQuery) => {
  const response = await axiosClient.get<
    Success<GetJobVisitAfterPhotosResponse>
  >(`/job-visits/${jobVisitId}/after-photos`, { params });

  return response.data;
};

// NOTE: DELETE /job-visits/:id/after-photos. The photos are the URLs exactly as the list returned them. The body goes in `data`, because Axios sends no body with DELETE otherwise. The files are deleted from S3 for good.
// FUNCTION
export const deleteJobVisitAfterPhotos = async ({
  jobVisitId,
  ...body
}: DeleteJobVisitAfterPhotosRequestBody & { jobVisitId: string }) => {
  const response = await axiosClient.delete<
    Success<DeleteJobVisitAfterPhotosResponse>
  >(`/job-visits/${jobVisitId}/after-photos`, { data: body });

  return response.data;
};

// NOTE: POST /job-visits/:id/summary. A visit has one summary, only the leader writes it.
// FUNCTION
export const createJobVisitSummary = async ({
  jobVisitId,
  ...body
}: CreateJobVisitSummaryRequestBody & { jobVisitId: string }) => {
  const response = await axiosClient.post<
    Success<CreateJobVisitSummaryResponse>
  >(`/job-visits/${jobVisitId}/summary`, body);

  return response.data;
};

// NOTE: PATCH /job-visits/:id/summary. Replaces the whole summary.
// FUNCTION
export const updateJobVisitSummary = async ({
  jobVisitId,
  ...body
}: UpdateJobVisitSummaryRequestBody & { jobVisitId: string }) => {
  const response = await axiosClient.patch<
    Success<UpdateJobVisitSummaryResponse>
  >(`/job-visits/${jobVisitId}/summary`, body);

  return response.data;
};

// NOTE: DELETE /job-visits/:id/summary. No body, the summary goes back to null.
// FUNCTION
export const deleteJobVisitSummary = async (jobVisitId: string) => {
  const response = await axiosClient.delete<
    Success<DeleteJobVisitSummaryResponse>
  >(`/job-visits/${jobVisitId}/summary`);

  return response.data;
};

// NOTE: GET /job-visits/:id/sor-lines
// FUNCTION
export const getJobVisitSorLines = async (
  jobVisitId: string,
  query: GetJobVisitSorLinesQueryParams,
) => {
  const response = await axiosClient.get<Success<GetJobVisitSorLinesResponse>>(
    `/job-visits/${jobVisitId}/sor-lines`,
    { params: query },
  );

  return response.data;
};

// NOTE: GET /job-visits/:id/sor-lines/available
// FUNCTION
export const getJobVisitAvailableSorLines = async (
  jobVisitId: string,
  query: GetJobVisitAvailableSorLinesQueryParams,
) => {
  const response = await axiosClient.get<
    Success<GetJobVisitAvailableSorLinesResponse>
  >(`/job-visits/${jobVisitId}/sor-lines/available`, { params: query });

  return response.data;
};

// NOTE: POST /job-visits/:id/sor-lines. Adds lines that are not on the contract
// FUNCTION
export const addJobVisitSorLines = async ({
  jobVisitId,
  ...body
}: AddJobVisitSorLinesRequestBody & { jobVisitId: string }) => {
  const response = await axiosClient.post<Success<AddJobVisitSorLinesResponse>>(
    `/job-visits/${jobVisitId}/sor-lines`,
    body,
  );

  return response.data;
};

// NOTE: PATCH /job-visits/:id/sor-lines/:lineId. lineId is the contractSorLineId, or the sorLineId of an extra line
// FUNCTION
export const updateJobVisitSorLine = async ({
  jobVisitId,
  lineId,
  ...body
}: UpdateJobVisitSorLineRequestBody & {
  jobVisitId: string;
  lineId: string;
}) => {
  const response = await axiosClient.patch<
    Success<UpdateJobVisitSorLineResponse>
  >(`/job-visits/${jobVisitId}/sor-lines/${lineId}`, body);

  return response.data;
};

// NOTE: POST /job-visits/:id/complete. Also stops every timer still running or paused
// FUNCTION
export const completeJobVisit = async ({
  jobVisitId,
  ...body
}: CompleteJobVisitRequestBody & { jobVisitId: string }) => {
  const response = await axiosClient.post<Success<CompleteJobVisitResponse>>(
    `/job-visits/${jobVisitId}/complete`,
    body,
  );

  return response.data;
};

// NOTE: POST /job-visits/:id/branded-pdf/upload-url. A new upload link, for a completed visit whose PDF is not saved yet
// FUNCTION
export const createJobVisitBrandedPdfUploadUrl = async (jobVisitId: string) => {
  const response = await axiosClient.post<
    Success<CreateJobVisitBrandedPdfUploadUrlResponse>
  >(`/job-visits/${jobVisitId}/branded-pdf/upload-url`);

  return response.data;
};

// NOTE: the branded PDF goes straight to S3 with PUT, like a photo, and only as application/pdf. It can be uploaded only once, so a 412 means the file is already there.
// FUNCTION
export const uploadJobVisitBrandedPdfToS3 = async (
  uploadUrl: string,
  file: Blob,
) => {
  await axios.put(uploadUrl, file, {
    headers: { "Content-Type": "application/pdf", "If-None-Match": "*" },
    timeout: PHOTO_UPLOAD_TIMEOUT_MS,
    validateStatus: (status) =>
      (status >= 200 && status < 300) || status === 412,
  });
};

// NOTE: POST /job-visits/:id/branded-pdf. Sent once, after S3 has the file
// FUNCTION
export const submitJobVisitBrandedPdf = async ({
  jobVisitId,
  ...body
}: SubmitJobVisitBrandedPdfRequestBody & { jobVisitId: string }) => {
  const response = await axiosClient.post<
    Success<SubmitJobVisitBrandedPdfResponse>
  >(`/job-visits/${jobVisitId}/branded-pdf`, body);

  return response.data;
};

// NOTE: POST /job-visits/:id/variations/:variationId/pdf/upload-url. Planner only, on a variation that is not approved or rejected
// FUNCTION
export const createJobVisitVariationPdfUploadUrl = async ({
  jobVisitId,
  variationId,
}: {
  jobVisitId: string;
  variationId: string;
}) => {
  const response = await axiosClient.post<
    Success<CreateJobVisitVariationPdfUploadUrlResponse>
  >(`/job-visits/${jobVisitId}/variations/${variationId}/pdf/upload-url`);

  return response.data;
};

// NOTE: the variation PDF goes straight to S3 with PUT, with plain axios like a photo
// FUNCTION
export const uploadJobVisitVariationPdfToS3 = async (
  uploadUrl: string,
  file: Blob,
) => {
  await axios.put(uploadUrl, file, {
    headers: { "Content-Type": "application/pdf" },
    timeout: PHOTO_UPLOAD_TIMEOUT_MS,
  });
};

// NOTE: POST /job-visits/:id/variations/:variationId/pdf. Sent after S3 has the file. It replaces an earlier PDF
// FUNCTION
export const submitJobVisitVariationPdf = async ({
  jobVisitId,
  variationId,
  ...body
}: SubmitJobVisitVariationPdfRequestBody & {
  jobVisitId: string;
  variationId: string;
}) => {
  const response = await axiosClient.post<
    Success<SubmitJobVisitVariationPdfResponse>
  >(`/job-visits/${jobVisitId}/variations/${variationId}/pdf`, body);

  return response.data;
};

// NOTE: PATCH /job-visits/:id/variations/:variationId/price. Planner only, on a variation that is not approved or rejected. The price is in whole pence
// FUNCTION
export const updateJobVisitVariationPrice = async ({
  jobVisitId,
  variationId,
  ...body
}: UpdateJobVisitVariationPriceRequestBody & {
  jobVisitId: string;
  variationId: string;
}) => {
  const response = await axiosClient.patch<
    Success<UpdateJobVisitVariationPriceResponse>
  >(`/job-visits/${jobVisitId}/variations/${variationId}/price`, body);

  return response.data;
};

// NOTE: PATCH /job-visits/:id/variations/:variationId/requires-new-visit. Planner only, on an approved variation. false only while the visit is planned or ongoing. No visit is created
// FUNCTION
export const updateJobVisitVariationRequiresNewVisit = async ({
  jobVisitId,
  variationId,
  ...body
}: VariationRequiresNewVisitRequestBody & {
  jobVisitId: string;
  variationId: string;
}) => {
  const response = await axiosClient.patch<
    Success<VariationRequiresNewVisitResponse>
  >(
    `/job-visits/${jobVisitId}/variations/${variationId}/requires-new-visit`,
    body,
  );

  return response.data;
};

// NOTE: POST /job-visits/:id/variations/:variationId/submit-in-connect. Planner only, on a draft with a PDF. It only records it: nothing is sent to Connect
// FUNCTION
export const submitJobVisitVariationInConnect = async ({
  jobVisitId,
  variationId,
}: {
  jobVisitId: string;
  variationId: string;
}) => {
  const response = await axiosClient.post<
    Success<SubmitJobVisitVariationInConnectResponse>
  >(`/job-visits/${jobVisitId}/variations/${variationId}/submit-in-connect`);

  return response.data;
};

// NOTE: POST /job-visits/:id/variations/:variationId/approval-proofs/image-upload-urls. Planner only, on a variation submitted in Connect
// FUNCTION
export const createJobVisitVariationApprovalProofUploadUrls = async ({
  jobVisitId,
  variationId,
  ...body
}: CreateJobVisitVariationApprovalProofUploadUrlsRequestBody & {
  jobVisitId: string;
  variationId: string;
}) => {
  const response = await axiosClient.post<
    Success<CreateJobVisitVariationApprovalProofUploadUrlsResponse>
  >(
    `/job-visits/${jobVisitId}/variations/${variationId}/approval-proofs/image-upload-urls`,
    body,
  );

  return response.data;
};

// Gets the upload URLs, uploads every proof image, and returns their keys in the order of the files. The keys are what the approve API takes.
// FUNCTION
export const uploadJobVisitVariationApprovalProofs = async ({
  jobVisitId,
  variationId,
  images,
}: {
  jobVisitId: string;
  variationId: string;
  images: File[];
}) => {
  const response = await createJobVisitVariationApprovalProofUploadUrls({
    jobVisitId,
    variationId,
    // NOTE: the approve form already refused any type other than JPEG and PNG
    images: images.map((image) => ({
      contentType: image.type as "image/jpeg" | "image/png",
    })),
  });
  const { imageUploadUrls } = response.data;

  await Promise.all(
    imageUploadUrls.map(({ uploadUrl }, index) =>
      uploadPhotoToS3(uploadUrl, images[index]),
    ),
  );

  return imageUploadUrls.map(({ key }) => key);
};

// NOTE: POST /job-visits/:id/variations/:variationId/approve. Planner only. An approval is final. The proofs are keys from the upload step.
// FUNCTION
export const approveJobVisitVariation = async ({
  jobVisitId,
  variationId,
  ...body
}: ApproveJobVisitVariationRequestBody & {
  jobVisitId: string;
  variationId: string;
}) => {
  const response = await axiosClient.post<
    Success<ApproveJobVisitVariationResponse>
  >(`/job-visits/${jobVisitId}/variations/${variationId}/approve`, body);

  return response.data;
};

// NOTE: GET /job-visits/:id/branded-pdf. A link to the saved PDF, valid for 5 minutes
// FUNCTION
export const getJobVisitBrandedPdf = async (jobVisitId: string) => {
  const response = await axiosClient.get<
    Success<GetJobVisitBrandedPdfResponse>
  >(`/job-visits/${jobVisitId}/branded-pdf`);

  return response.data;
};

// NOTE: POST /job-visits/:id/unblock. Planner only. The timers stay paused until the gang leader resumes them
// FUNCTION
export const unblockJobVisit = async (jobVisitId: string) => {
  const response = await axiosClient.post<Success<UnblockJobVisitResponse>>(
    `/job-visits/${jobVisitId}/unblock`,
  );

  return response.data;
};

// NOTE: PATCH /job-visits/:id/timers/:userId. Planner only. Corrects the start or end time of one person
// FUNCTION
export const changeJobVisitTimes = async ({
  jobVisitId,
  userId,
  ...body
}: ChangeJobVisitTimesRequestBody & { jobVisitId: string; userId: string }) => {
  const response = await axiosClient.patch<
    Success<ChangeJobVisitTimesResponse>
  >(`/job-visits/${jobVisitId}/timers/${userId}`, body);

  return response.data;
};

// NOTE: PATCH /job-visits/:id/status. Cancels or postpones the visit
// FUNCTION
export const changeJobVisitStatus = async ({
  jobVisitId,
  ...body
}: ChangeJobVisitStatusRequestBody & { jobVisitId: string }) => {
  const response = await axiosClient.patch<
    Success<ChangeJobVisitStatusResponse>
  >(`/job-visits/${jobVisitId}/status`, body);

  return response.data;
};

// NOTE: PATCH /job-visits/:id/reschedule. Plans a postponed visit again
// FUNCTION
export const rescheduleJobVisit = async ({
  jobVisitId,
  ...body
}: RescheduleJobVisitRequestBody & { jobVisitId: string }) => {
  const response = await axiosClient.patch<Success<RescheduleJobVisitResponse>>(
    `/job-visits/${jobVisitId}/reschedule`,
    body,
  );

  return response.data;
};

// NOTE: GET /job-visits/:id/history. A planner, or the operative who leads the visit's gang today
// FUNCTION
export const getJobVisitHistories = async (
  jobVisitId: string,
  query: GetJobVisitHistoriesQueryParams,
) => {
  const response = await axiosClient.get<Success<GetJobVisitHistoriesResponse>>(
    `/job-visits/${jobVisitId}/history`,
    { params: query },
  );

  return response.data;
};

// NOTE: GET /job-visits/:id/variations. A planner or an operative, newest first
// FUNCTION
export const getJobVisitVariations = async (
  jobVisitId: string,
  query: GetJobVisitVariationsQuery,
) => {
  const response = await axiosClient.get<
    Success<GetJobVisitVariationsResponse>
  >(`/job-visits/${jobVisitId}/variations`, { params: query });

  return response.data;
};

// NOTE: GET /job-visit-variations. Planner only: the variations of every visit, filtered by the query
// FUNCTION
export const getAllJobVisitVariations = async (
  query: ListAllJobVisitVariationsQuery,
) => {
  const response = await axiosClient.get<
    Success<ListAllJobVisitVariationsResponse>
  >("/job-visit-variations", { params: query });

  return response.data;
};

// NOTE: GET /job-visits/stats/overview. A planner only
// FUNCTION
export const getJobVisitsStatsOverview = async () => {
  const response = await axiosClient.get<
    Success<GetJobVisitsStatsOverviewResponse>
  >("/job-visits/stats/overview");

  return response.data;
};

// NOTE: GET /job-visits/:id/stats/overview. A planner only
// FUNCTION
export const getJobVisitStatsOverview = async (jobVisitId: string) => {
  const response = await axiosClient.get<
    Success<GetJobVisitStatsOverviewResponse>
  >(`/job-visits/${jobVisitId}/stats/overview`);

  return response.data;
};

// NOTE: POST /job-visits/:id/timers/:userId/approve. Planner only, and final. An empty body approves all the time worked
// FUNCTION
export const approveJobVisitTimeSheet = async ({
  jobVisitId,
  userId,
  ...body
}: ApproveJobVisitTimeSheetRequestBody & {
  jobVisitId: string;
  userId: string;
}) => {
  const response = await axiosClient.post<
    Success<ApproveJobVisitTimeSheetResponse>
  >(`/job-visits/${jobVisitId}/timers/${userId}/approve`, body);

  return response.data;
};

// IMPORTS
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  BLOCKED_VISIT_REFETCH_MS,
  REPORT_SOR_PAGE_SIZE,
  REPORT_UPLOAD_URL_RETRIES,
} from "@/constants/operativeJob";
import { JOB_KEYS } from "@/hooks/useJobHook";
import type {
  GetJobVisitHistoriesQueryParams,
  GetJobVisitVariationsQuery,
  GetJobVisitResponse,
  JobVisitResponseData,
  ListJobVisitsQuery,
  GetJobVisitSorLinesQueryParams,
  GetJobVisitAvailableSorLinesQueryParams,
  JobVisitSorLine,
} from "@/response-types/jobVisitResponseType";
import {
  answerJobVisitRiskAssessment,
  approveJobVisitTimeSheet,
  createJobVisit,
  createJobVisitBeforePhotos,
  createJobVisitSummary,
  deleteJobVisitSummary,
  updateJobVisitSummary,
  createJobVisitAfterPhotos,
  deleteJobVisitAfterPhotos,
  getJobVisitAfterPhotos,
  uploadJobVisitAfterPhotos,
  createJobVisitCustomMethodStatement,
  createJobVisitCustomRiskAssessment,
  createJobVisitLeaderNote,
  createJobVisitVariation,
  updateJobVisitVariation,
  deleteJobVisitVariation,
  rejectJobVisitVariation,
  uploadJobVisitVariationRejectionProofs,
  uploadJobVisitVariationImages,
  deleteJobVisit,
  deleteJobVisitBeforePhotos,
  deleteJobVisitCustomMethodStatement,
  deleteJobVisitCustomRiskAssessment,
  deleteJobVisitLeaderNote,
  getJobVisitBeforePhotos,
  createJobVisitBrandedPdfUploadUrl,
  getJobVisitBrandedPdf,
  getJobVisitHistories,
  getJobVisitVariations,
  getAllJobVisitVariations,
  unblockJobVisit,
  getJobVisitDetails,
  getJobVisits,
  getJobVisitsStatsOverview,
  getJobVisitStatsOverview,
  pauseAllJobVisitTimers,
  pauseJobVisitTimer,
  resumeAllJobVisitTimers,
  resumeJobVisitTimer,
  startAllJobVisitTimers,
  stopJobVisitTimerLeftEarly,
  submitJobVisitFieldArrival,
  requestJobVisitScaffolding,
  updateJobVisit,
  updateJobVisitCustomMethodStatement,
  updateJobVisitCustomRiskAssessment,
  updateJobVisitLeaderNote,
  updateJobVisitRiskAssessmentAnswer,
  uploadJobVisitBeforePhotos,
  uploadJobVisitLeaderNoteImages,
  uploadJobVisitRiskAssessmentPhotos,
  getJobVisitSorLines,
  getJobVisitAvailableSorLines,
  completeJobVisit,
  changeJobVisitStatus,
  changeJobVisitTimes,
  rescheduleJobVisit,
  addJobVisitSorLines,
  updateJobVisitSorLine,
  submitJobVisitBrandedPdf,
  uploadJobVisitBrandedPdfToS3,
  submitJobVisitVariationInConnect,
  uploadJobVisitVariationApprovalProofs,
  approveJobVisitVariation,
  updateJobVisitVariationPrice,
  updateJobVisitVariationRequiresNewVisit,
  createJobVisitVariationPdfUploadUrl,
  uploadJobVisitVariationPdfToS3,
  submitJobVisitVariationPdf,
} from "@/services/jobVisitService";
import type { ListAllJobVisitVariationsQuery } from "@/types/planner";
import { getJobDetails } from "@/services/jobService";
import { handleApiError } from "@/utils/apiError";
import { handleApiSuccess } from "@/utils/apiSuccess";
import { openPage } from "@/utils/tab";
import { isVisitBlocked } from "@/utils/visitTimer";

// TYPES
type GetJobVisitSuccess = Extract<GetJobVisitResponse, { status: "success" }>;

// CONSTANTS
// Every job visit key lives here, so any other code reuses it from this object
export const JOB_VISIT_KEYS = {
  all: ["jobVisits"],
  histories: ["jobVisits", "histories"],
  variations: ["jobVisits", "variations"],
  allVariations: ["jobVisits", "allVariations"],
  sorLines: ["jobVisits", "sorLines"],
  availableSorLines: ["jobVisits", "availableSorLines"],
  updateSorLine: ["jobVisits", "updateSorLine"],
  addSorLines: ["jobVisits", "addSorLines"],
  complete: ["jobVisits", "complete"],
  createBrandedPdfUploadUrl: ["jobVisits", "createBrandedPdfUploadUrl"],
  createReportPdf: ["jobVisits", "createReportPdf"],
  uploadBrandedPdf: ["jobVisits", "uploadBrandedPdf"],
  submitBrandedPdf: ["jobVisits", "submitBrandedPdf"],
  viewBrandedPdf: ["jobVisits", "viewBrandedPdf"],
  unblock: ["jobVisits", "unblock"],
  changeStatus: ["jobVisits", "changeStatus"],
  changeTimes: ["jobVisits", "changeTimes"],
  approveTimeSheet: ["jobVisits", "approveTimeSheet"],
  reschedule: ["jobVisits", "reschedule"],
  list: ["jobVisits", "list"],
  statsOverview: ["jobVisits", "statsOverview"],
  visitStatsOverview: ["jobVisits", "visitStatsOverview"],
  details: ["jobVisits", "details"],
  update: ["jobVisits", "update"],
  delete: ["jobVisits", "delete"],
  create: ["jobVisits", "create"],
  pauseTimer: ["jobVisits", "pauseTimer"],
  resumeTimer: ["jobVisits", "resumeTimer"],
  leftEarlyTimer: ["jobVisits", "leftEarlyTimer"],
  startAllTimers: ["jobVisits", "startAllTimers"],
  arriveAtField: ["jobVisits", "arriveAtField"],
  requestScaffolding: ["jobVisits", "requestScaffolding"],
  pauseAllTimers: ["jobVisits", "pauseAllTimers"],
  resumeAllTimers: ["jobVisits", "resumeAllTimers"],
  answerRiskAssessment: ["jobVisits", "answerRiskAssessment"],
  updateRiskAssessmentAnswer: ["jobVisits", "updateRiskAssessmentAnswer"],
  uploadRiskAssessmentPhotos: ["jobVisits", "uploadRiskAssessmentPhotos"],
  createCustomRiskAssessment: ["jobVisits", "createCustomRiskAssessment"],
  createCustomMethodStatement: ["jobVisits", "createCustomMethodStatement"],
  updateCustomRiskAssessment: ["jobVisits", "updateCustomRiskAssessment"],
  deleteCustomRiskAssessment: ["jobVisits", "deleteCustomRiskAssessment"],
  updateCustomMethodStatement: ["jobVisits", "updateCustomMethodStatement"],
  deleteCustomMethodStatement: ["jobVisits", "deleteCustomMethodStatement"],
  uploadLeaderNoteImages: ["jobVisits", "uploadLeaderNoteImages"],
  uploadVariationImages: ["jobVisits", "uploadVariationImages"],
  createVariation: ["jobVisits", "createVariation"],
  updateVariation: ["jobVisits", "updateVariation"],
  deleteVariation: ["jobVisits", "deleteVariation"],
  uploadVariationRejectionProofs: [
    "jobVisits",
    "uploadVariationRejectionProofs",
  ],
  rejectVariation: ["jobVisits", "rejectVariation"],
  updateVariationPrice: ["jobVisits", "updateVariationPrice"],
  updateVariationRequiresNewVisit: [
    "jobVisits",
    "updateVariationRequiresNewVisit",
  ],
  submitVariationInConnect: ["jobVisits", "submitVariationInConnect"],
  uploadVariationApprovalProofs: ["jobVisits", "uploadVariationApprovalProofs"],
  approveVariation: ["jobVisits", "approveVariation"],
  createVariationPdf: ["jobVisits", "createVariationPdf"],
  createVariationPdfUploadUrl: ["jobVisits", "createVariationPdfUploadUrl"],
  uploadVariationPdf: ["jobVisits", "uploadVariationPdf"],
  submitVariationPdf: ["jobVisits", "submitVariationPdf"],
  createLeaderNote: ["jobVisits", "createLeaderNote"],
  updateLeaderNote: ["jobVisits", "updateLeaderNote"],
  deleteLeaderNote: ["jobVisits", "deleteLeaderNote"],
  beforePhotos: ["jobVisits", "beforePhotos"],
  afterPhotos: ["jobVisits", "afterPhotos"],
  createSummary: ["jobVisits", "createSummary"],
  updateSummary: ["jobVisits", "updateSummary"],
  deleteSummary: ["jobVisits", "deleteSummary"],
  uploadAfterPhotos: ["jobVisits", "uploadAfterPhotos"],
  createAfterPhotos: ["jobVisits", "createAfterPhotos"],
  deleteAfterPhotos: ["jobVisits", "deleteAfterPhotos"],
  uploadBeforePhotos: ["jobVisits", "uploadBeforePhotos"],
  createBeforePhotos: ["jobVisits", "createBeforePhotos"],
  deleteBeforePhotos: ["jobVisits", "deleteBeforePhotos"],
} as const;

// FUNCTION
export const useCreateJobVisit = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: JOB_VISIT_KEYS.create,
    mutationFn: createJobVisit,
    onSuccess: (response) => {
      handleApiSuccess(response);
      // NOTE: the job details may show its visits, so they are read again too
      return Promise.all([
        queryClient.invalidateQueries({ queryKey: JOB_VISIT_KEYS.all }),
        queryClient.invalidateQueries({ queryKey: JOB_KEYS.details }),
      ]);
    },
    onError: (error) => {
      handleApiError(error);
    },
  });
};

// NOTE: errors are shown by the query cache in src/lib/queryClient.ts, so a query has no error handling of its own
// FUNCTION
export const useGetJobVisits = (query: ListJobVisitsQuery = {}) =>
  useQuery({
    queryKey: [...JOB_VISIT_KEYS.list, query],
    queryFn: () => getJobVisits(query),
    // The current rows stay on screen while another page loads
    placeholderData: keepPreviousData,
  });

// NOTE: under JOB_VISIT_KEYS.all, so a correction of a time reads the numbers again
// FUNCTION
export const useGetJobVisitsStatsOverview = () =>
  useQuery({
    queryKey: JOB_VISIT_KEYS.statsOverview,
    queryFn: getJobVisitsStatsOverview,
  });

// The numbers of one visit. Waits until there is a job visit ID
// FUNCTION
export const useGetJobVisitStatsOverview = (jobVisitId: string) =>
  useQuery({
    queryKey: [...JOB_VISIT_KEYS.visitStatsOverview, jobVisitId],
    queryFn: () => getJobVisitStatsOverview(jobVisitId),
    enabled: Boolean(jobVisitId),
  });

// Waits until there is a job visit ID
// FUNCTION
export const useGetJobVisitDetails = (jobVisitId: string) =>
  useQuery({
    queryKey: [...JOB_VISIT_KEYS.details, jobVisitId],
    queryFn: () => getJobVisitDetails(jobVisitId),
    enabled: Boolean(jobVisitId),
    // NOTE: a blocked visit is read again, so the gang sees when the planner removes the block
    refetchInterval: ({ state }) =>
      isVisitBlocked(state.data?.data.jobVisit)
        ? BLOCKED_VISIT_REFETCH_MS
        : false,
  });

// FUNCTION
export const useDeleteJobVisit = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: JOB_VISIT_KEYS.delete,
    mutationFn: deleteJobVisit,
    onSuccess: (response) => {
      handleApiSuccess(response);
      // NOTE: only the lists, because the deleted visit's details no longer exist
      return queryClient.invalidateQueries({ queryKey: JOB_VISIT_KEYS.list });
    },
    onError: (error) => {
      handleApiError(error);
    },
  });
};

// FUNCTION
export const useUpdateJobVisit = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: JOB_VISIT_KEYS.update,
    mutationFn: updateJobVisit,
    onSuccess: (response) => {
      handleApiSuccess(response);
      // NOTE: returned, so the mutation stays pending until the new data is in
      return queryClient.invalidateQueries({ queryKey: JOB_VISIT_KEYS.all });
    },
    onError: (error) => {
      handleApiError(error);
    },
  });
};

// NOTE: every timer call returns the whole visit, so it replaces the cached details and the timers on screen update at once
// FUNCTION
const useSaveTimerVisit = () => {
  const queryClient = useQueryClient();

  return (
    jobVisitId: string,
    response: { data: { jobVisit: JobVisitResponseData } },
  ) => {
    queryClient.setQueryData<GetJobVisitSuccess>(
      [...JOB_VISIT_KEYS.details, jobVisitId],
      (old) => old && { ...old, data: response.data },
    );
    // NOTE: starting the timers moves the visit to ongoing, so the lists are old
    queryClient.invalidateQueries({ queryKey: JOB_VISIT_KEYS.list });
    // NOTE: every change adds an entry to the history of the visit
    queryClient.invalidateQueries({
      queryKey: [...JOB_VISIT_KEYS.histories, jobVisitId],
    });
  };
};

// FUNCTION
export const usePauseJobVisitTimer = () => {
  const saveVisit = useSaveTimerVisit();

  return useMutation({
    mutationKey: JOB_VISIT_KEYS.pauseTimer,
    mutationFn: pauseJobVisitTimer,
    onSuccess: (response, { jobVisitId }) => {
      handleApiSuccess(response);
      saveVisit(jobVisitId, response);
    },
    onError: (error) => {
      handleApiError(error);
    },
  });
};

// FUNCTION
export const useResumeJobVisitTimer = () => {
  const saveVisit = useSaveTimerVisit();

  return useMutation({
    mutationKey: JOB_VISIT_KEYS.resumeTimer,
    mutationFn: resumeJobVisitTimer,
    onSuccess: (response, { jobVisitId }) => {
      handleApiSuccess(response);
      saveVisit(jobVisitId, response);
    },
    onError: (error) => {
      handleApiError(error);
    },
  });
};

// FUNCTION
export const useStopJobVisitTimerLeftEarly = () => {
  const saveVisit = useSaveTimerVisit();

  return useMutation({
    mutationKey: JOB_VISIT_KEYS.leftEarlyTimer,
    mutationFn: stopJobVisitTimerLeftEarly,
    onSuccess: (response, { jobVisitId }) => {
      handleApiSuccess(response);
      saveVisit(jobVisitId, response);
    },
    onError: (error) => {
      handleApiError(error);
    },
  });
};

// FUNCTION
export const useStartAllJobVisitTimers = () => {
  const saveVisit = useSaveTimerVisit();

  return useMutation({
    mutationKey: JOB_VISIT_KEYS.startAllTimers,
    mutationFn: startAllJobVisitTimers,
    onSuccess: (response, jobVisitId) => {
      handleApiSuccess(response);
      saveVisit(jobVisitId, response);
    },
    onError: (error) => {
      handleApiError(error);
    },
  });
};

// FUNCTION
export const useSubmitJobVisitFieldArrival = () => {
  const saveVisit = useSaveTimerVisit();

  return useMutation({
    mutationKey: JOB_VISIT_KEYS.arriveAtField,
    mutationFn: submitJobVisitFieldArrival,
    onSuccess: (response, jobVisitId) => {
      handleApiSuccess(response);
      saveVisit(jobVisitId, response);
    },
    onError: (error) => {
      handleApiError(error);
    },
  });
};

// FUNCTION
export const useRequestJobVisitScaffolding = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: JOB_VISIT_KEYS.requestScaffolding,
    mutationFn: requestJobVisitScaffolding,
    onSuccess: (response) => {
      handleApiSuccess(response);
    },
    onError: (error) => {
      handleApiError(error);
    },
    // NOTE: read again after a failure too, as the request may have been sent elsewhere
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: JOB_VISIT_KEYS.all }),
  });
};

// NOTE: no success toast, because this is only the first step of submitting a variation. The result is the list of image keys for the variation call.
// FUNCTION
export const useUploadJobVisitVariationImages = () =>
  useMutation({
    mutationKey: JOB_VISIT_KEYS.uploadVariationImages,
    mutationFn: uploadJobVisitVariationImages,
    onError: (error) => {
      handleApiError(error);
    },
  });

// FUNCTION
export const useCreateJobVisitVariation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: JOB_VISIT_KEYS.createVariation,
    mutationFn: createJobVisitVariation,
    onSuccess: (response) => {
      handleApiSuccess(response);
    },
    onError: (error) => {
      handleApiError(error);
    },
    // NOTE: read again after a failure too, as the visit may have been changed elsewhere
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: JOB_VISIT_KEYS.all }),
  });
};

// FUNCTION
export const useUpdateJobVisitVariation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: JOB_VISIT_KEYS.updateVariation,
    mutationFn: updateJobVisitVariation,
    onSuccess: (response) => {
      handleApiSuccess(response);
    },
    onError: (error) => {
      handleApiError(error);
    },
    // NOTE: read again after a failure too, as the variation may have been changed or deleted elsewhere
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: JOB_VISIT_KEYS.all }),
  });
};

// FUNCTION
export const useDeleteJobVisitVariation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: JOB_VISIT_KEYS.deleteVariation,
    mutationFn: deleteJobVisitVariation,
    onSuccess: (response) => {
      handleApiSuccess(response);
    },
    onError: (error) => {
      handleApiError(error);
    },
    // NOTE: read again after a failure too, as the variation may have been changed or deleted elsewhere
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: JOB_VISIT_KEYS.all }),
  });
};

// NOTE: no success toast, because this is only the first step of rejecting a variation. The result is the list of proof keys for the reject call.
// FUNCTION
export const useUploadJobVisitVariationRejectionProofs = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: JOB_VISIT_KEYS.uploadVariationRejectionProofs,
    mutationFn: uploadJobVisitVariationRejectionProofs,
    onError: (error) => {
      handleApiError(error);
      // NOTE: the server refuses a variation that was changed elsewhere, so it is read again
      queryClient.invalidateQueries({ queryKey: JOB_VISIT_KEYS.all });
    },
  });
};

// FUNCTION
export const useRejectJobVisitVariation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: JOB_VISIT_KEYS.rejectVariation,
    mutationFn: rejectJobVisitVariation,
    onSuccess: (response) => {
      handleApiSuccess(response);
    },
    onError: (error) => {
      handleApiError(error);
    },
    // NOTE: read again after a failure too, as the variation may have been changed or deleted by the leader
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: JOB_VISIT_KEYS.all }),
  });
};

// FUNCTION
export const useUpdateJobVisitVariationPrice = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: JOB_VISIT_KEYS.updateVariationPrice,
    mutationFn: updateJobVisitVariationPrice,
    onSuccess: (response) => {
      handleApiSuccess(response);
    },
    onError: (error) => {
      handleApiError(error);
    },
    // NOTE: read again after a failure too, as the variation may have been changed or deleted by the leader
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: JOB_VISIT_KEYS.all }),
  });
};

// FUNCTION
export const useUpdateJobVisitVariationRequiresNewVisit = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: JOB_VISIT_KEYS.updateVariationRequiresNewVisit,
    mutationFn: updateJobVisitVariationRequiresNewVisit,
    onSuccess: (response) => {
      handleApiSuccess(response);
    },
    onError: (error) => {
      handleApiError(error);
    },
    // NOTE: read again after a failure too, as the visit may have been completed or cancelled meanwhile
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: JOB_VISIT_KEYS.all }),
  });
};

// FUNCTION
export const useSubmitJobVisitVariationInConnect = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: JOB_VISIT_KEYS.submitVariationInConnect,
    mutationFn: submitJobVisitVariationInConnect,
    onSuccess: (response) => {
      handleApiSuccess(response);
    },
    onError: (error) => {
      handleApiError(error);
    },
    // NOTE: read again after a failure too, as the variation may have been changed or deleted by the leader
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: JOB_VISIT_KEYS.all }),
  });
};

// NOTE: no success toast, because the approve call that follows shows one
// FUNCTION
export const useUploadJobVisitVariationApprovalProofs = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: JOB_VISIT_KEYS.uploadVariationApprovalProofs,
    mutationFn: uploadJobVisitVariationApprovalProofs,
    onError: (error) => {
      handleApiError(error);
      // NOTE: the server refuses a variation that was changed elsewhere, so it is read again
      queryClient.invalidateQueries({ queryKey: JOB_VISIT_KEYS.all });
    },
  });
};

// FUNCTION
export const useApproveJobVisitVariation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: JOB_VISIT_KEYS.approveVariation,
    mutationFn: approveJobVisitVariation,
    onSuccess: (response) => {
      handleApiSuccess(response);
    },
    onError: (error) => {
      handleApiError(error);
    },
    // NOTE: read again after a failure too, as the variation may have been changed elsewhere
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: JOB_VISIT_KEYS.all }),
  });
};

// FUNCTION
export const usePauseAllJobVisitTimers = () => {
  const saveVisit = useSaveTimerVisit();

  return useMutation({
    mutationKey: JOB_VISIT_KEYS.pauseAllTimers,
    mutationFn: pauseAllJobVisitTimers,
    onSuccess: (response, { jobVisitId }) => {
      handleApiSuccess(response);
      saveVisit(jobVisitId, response);
    },
    onError: (error) => {
      handleApiError(error);
    },
  });
};

// FUNCTION
export const useResumeAllJobVisitTimers = () => {
  const saveVisit = useSaveTimerVisit();

  return useMutation({
    mutationKey: JOB_VISIT_KEYS.resumeAllTimers,
    mutationFn: resumeAllJobVisitTimers,
    onSuccess: (response, jobVisitId) => {
      handleApiSuccess(response);
      saveVisit(jobVisitId, response);
    },
    onError: (error) => {
      handleApiError(error);
    },
  });
};

// NOTE: no success toast, because this is only the first step of saving an answer. The result is the list of photo keys for the answer call.
// FUNCTION
export const useUploadJobVisitRiskAssessmentPhotos = () =>
  useMutation({
    mutationKey: JOB_VISIT_KEYS.uploadRiskAssessmentPhotos,
    mutationFn: uploadJobVisitRiskAssessmentPhotos,
    onError: (error) => {
      handleApiError(error);
    },
  });

// FUNCTION
export const useAnswerJobVisitRiskAssessment = () => {
  const saveVisit = useSaveTimerVisit();

  return useMutation({
    mutationKey: JOB_VISIT_KEYS.answerRiskAssessment,
    mutationFn: answerJobVisitRiskAssessment,
    onSuccess: (response, { jobVisitId }) => {
      handleApiSuccess(response);
      saveVisit(jobVisitId, response);
    },
    onError: (error) => {
      handleApiError(error);
    },
  });
};

// FUNCTION
export const useUpdateJobVisitRiskAssessmentAnswer = () => {
  const saveVisit = useSaveTimerVisit();

  return useMutation({
    mutationKey: JOB_VISIT_KEYS.updateRiskAssessmentAnswer,
    mutationFn: updateJobVisitRiskAssessmentAnswer,
    onSuccess: (response, { jobVisitId }) => {
      handleApiSuccess(response);
      saveVisit(jobVisitId, response);
    },
    onError: (error) => {
      handleApiError(error);
    },
  });
};

// FUNCTION
export const useCreateJobVisitCustomRiskAssessment = () => {
  const saveVisit = useSaveTimerVisit();

  return useMutation({
    mutationKey: JOB_VISIT_KEYS.createCustomRiskAssessment,
    mutationFn: createJobVisitCustomRiskAssessment,
    onSuccess: (response, { jobVisitId }) => {
      handleApiSuccess(response);
      saveVisit(jobVisitId, response);
    },
    onError: (error) => {
      handleApiError(error);
    },
  });
};

// FUNCTION
export const useCreateJobVisitCustomMethodStatement = () => {
  const saveVisit = useSaveTimerVisit();

  return useMutation({
    mutationKey: JOB_VISIT_KEYS.createCustomMethodStatement,
    mutationFn: createJobVisitCustomMethodStatement,
    onSuccess: (response, { jobVisitId }) => {
      handleApiSuccess(response);
      saveVisit(jobVisitId, response);
    },
    onError: (error) => {
      handleApiError(error);
    },
  });
};

// FUNCTION
export const useUpdateJobVisitCustomRiskAssessment = () => {
  const saveVisit = useSaveTimerVisit();

  return useMutation({
    mutationKey: JOB_VISIT_KEYS.updateCustomRiskAssessment,
    mutationFn: updateJobVisitCustomRiskAssessment,
    onSuccess: (response, { jobVisitId }) => {
      handleApiSuccess(response);
      saveVisit(jobVisitId, response);
    },
    onError: (error) => {
      handleApiError(error);
    },
  });
};

// FUNCTION
export const useDeleteJobVisitCustomRiskAssessment = () => {
  const saveVisit = useSaveTimerVisit();

  return useMutation({
    mutationKey: JOB_VISIT_KEYS.deleteCustomRiskAssessment,
    mutationFn: deleteJobVisitCustomRiskAssessment,
    onSuccess: (response, { jobVisitId }) => {
      handleApiSuccess(response);
      saveVisit(jobVisitId, response);
    },
    onError: (error) => {
      handleApiError(error);
    },
  });
};

// FUNCTION
export const useUpdateJobVisitCustomMethodStatement = () => {
  const saveVisit = useSaveTimerVisit();

  return useMutation({
    mutationKey: JOB_VISIT_KEYS.updateCustomMethodStatement,
    mutationFn: updateJobVisitCustomMethodStatement,
    onSuccess: (response, { jobVisitId }) => {
      handleApiSuccess(response);
      saveVisit(jobVisitId, response);
    },
    onError: (error) => {
      handleApiError(error);
    },
  });
};

// FUNCTION
export const useDeleteJobVisitCustomMethodStatement = () => {
  const saveVisit = useSaveTimerVisit();

  return useMutation({
    mutationKey: JOB_VISIT_KEYS.deleteCustomMethodStatement,
    mutationFn: deleteJobVisitCustomMethodStatement,
    onSuccess: (response, { jobVisitId }) => {
      handleApiSuccess(response);
      saveVisit(jobVisitId, response);
    },
    onError: (error) => {
      handleApiError(error);
    },
  });
};

// NOTE: no success toast, because this is only the first step of saving a note. The result is the list of image keys for the note call.
// FUNCTION
export const useUploadJobVisitLeaderNoteImages = () =>
  useMutation({
    mutationKey: JOB_VISIT_KEYS.uploadLeaderNoteImages,
    mutationFn: uploadJobVisitLeaderNoteImages,
    onError: (error) => {
      handleApiError(error);
    },
  });

// FUNCTION
export const useCreateJobVisitLeaderNote = () => {
  const saveVisit = useSaveTimerVisit();

  return useMutation({
    mutationKey: JOB_VISIT_KEYS.createLeaderNote,
    mutationFn: createJobVisitLeaderNote,
    onSuccess: (response, { jobVisitId }) => {
      handleApiSuccess(response);
      saveVisit(jobVisitId, response);
    },
    onError: (error) => {
      handleApiError(error);
    },
  });
};

// FUNCTION
export const useUpdateJobVisitLeaderNote = () => {
  const saveVisit = useSaveTimerVisit();

  return useMutation({
    mutationKey: JOB_VISIT_KEYS.updateLeaderNote,
    mutationFn: updateJobVisitLeaderNote,
    onSuccess: (response, { jobVisitId }) => {
      handleApiSuccess(response);
      saveVisit(jobVisitId, response);
    },
    onError: (error) => {
      handleApiError(error);
    },
  });
};

// FUNCTION
export const useDeleteJobVisitLeaderNote = () => {
  const saveVisit = useSaveTimerVisit();

  return useMutation({
    mutationKey: JOB_VISIT_KEYS.deleteLeaderNote,
    mutationFn: deleteJobVisitLeaderNote,
    onSuccess: (response, { jobVisitId }) => {
      handleApiSuccess(response);
      saveVisit(jobVisitId, response);
    },
    onError: (error) => {
      handleApiError(error);
    },
  });
};

// FUNCTION
export const useGetJobVisitBeforePhotos = (
  jobVisitId: string,
  query: { page?: number; limit?: number } = {},
) =>
  useQuery({
    queryKey: [...JOB_VISIT_KEYS.beforePhotos, jobVisitId, query],
    queryFn: () => getJobVisitBeforePhotos({ jobVisitId, ...query }),
    enabled: Boolean(jobVisitId),
  });

// NOTE: no success toast, because this is only the first step of adding photos. The result is the list of photo keys for the add call.
// FUNCTION
export const useUploadJobVisitBeforePhotos = () =>
  useMutation({
    mutationKey: JOB_VISIT_KEYS.uploadBeforePhotos,
    mutationFn: uploadJobVisitBeforePhotos,
    onError: (error) => {
      handleApiError(error);
    },
  });

// FUNCTION
export const useCreateJobVisitBeforePhotos = () => {
  const queryClient = useQueryClient();
  const saveVisit = useSaveTimerVisit();

  return useMutation({
    mutationKey: JOB_VISIT_KEYS.createBeforePhotos,
    mutationFn: createJobVisitBeforePhotos,
    onSuccess: (response, { jobVisitId }) => {
      handleApiSuccess(response);
      saveVisit(jobVisitId, response);
      // NOTE: returned, so the mutation stays pending until the list shows the new photos
      return queryClient.invalidateQueries({
        queryKey: [...JOB_VISIT_KEYS.beforePhotos, jobVisitId],
      });
    },
    onError: (error) => {
      handleApiError(error);
    },
  });
};

// FUNCTION
export const useDeleteJobVisitBeforePhotos = () => {
  const queryClient = useQueryClient();
  const saveVisit = useSaveTimerVisit();

  return useMutation({
    mutationKey: JOB_VISIT_KEYS.deleteBeforePhotos,
    mutationFn: deleteJobVisitBeforePhotos,
    onSuccess: (response, { jobVisitId }) => {
      handleApiSuccess(response);
      saveVisit(jobVisitId, response);
      // NOTE: returned, so the mutation stays pending until the list no longer shows the deleted photos
      return queryClient.invalidateQueries({
        queryKey: [...JOB_VISIT_KEYS.beforePhotos, jobVisitId],
      });
    },
    onError: (error) => {
      handleApiError(error);
    },
  });
};

// FUNCTION
export const useGetJobVisitAfterPhotos = (
  jobVisitId: string,
  query: { page?: number; limit?: number } = {},
) =>
  useQuery({
    queryKey: [...JOB_VISIT_KEYS.afterPhotos, jobVisitId, query],
    queryFn: () => getJobVisitAfterPhotos({ jobVisitId, ...query }),
    enabled: Boolean(jobVisitId),
  });

// NOTE: no success toast, because this is only the first step of adding photos. The result is the list of photo keys for the add call.
// FUNCTION
export const useUploadJobVisitAfterPhotos = () =>
  useMutation({
    mutationKey: JOB_VISIT_KEYS.uploadAfterPhotos,
    mutationFn: uploadJobVisitAfterPhotos,
    onError: (error) => {
      handleApiError(error);
    },
  });

// FUNCTION
export const useCreateJobVisitAfterPhotos = () => {
  const queryClient = useQueryClient();
  const saveVisit = useSaveTimerVisit();

  return useMutation({
    mutationKey: JOB_VISIT_KEYS.createAfterPhotos,
    mutationFn: createJobVisitAfterPhotos,
    onSuccess: (response, { jobVisitId }) => {
      handleApiSuccess(response);
      saveVisit(jobVisitId, response);
      // NOTE: returned, so the mutation stays pending until the list shows the new photos
      return queryClient.invalidateQueries({
        queryKey: [...JOB_VISIT_KEYS.afterPhotos, jobVisitId],
      });
    },
    onError: (error) => {
      handleApiError(error);
    },
  });
};

// FUNCTION
export const useDeleteJobVisitAfterPhotos = () => {
  const queryClient = useQueryClient();
  const saveVisit = useSaveTimerVisit();

  return useMutation({
    mutationKey: JOB_VISIT_KEYS.deleteAfterPhotos,
    mutationFn: deleteJobVisitAfterPhotos,
    onSuccess: (response, { jobVisitId }) => {
      handleApiSuccess(response);
      saveVisit(jobVisitId, response);
      // NOTE: returned, so the mutation stays pending until the list no longer shows the deleted photos
      return queryClient.invalidateQueries({
        queryKey: [...JOB_VISIT_KEYS.afterPhotos, jobVisitId],
      });
    },
    onError: (error) => {
      handleApiError(error);
    },
  });
};

// FUNCTION
export const useCreateJobVisitSummary = () => {
  const saveVisit = useSaveTimerVisit();

  return useMutation({
    mutationKey: JOB_VISIT_KEYS.createSummary,
    mutationFn: createJobVisitSummary,
    onSuccess: (response, variables) => {
      handleApiSuccess(response);
      saveVisit(variables.jobVisitId, response);
    },
    onError: (error) => {
      handleApiError(error);
    },
  });
};

// FUNCTION
export const useUpdateJobVisitSummary = () => {
  const saveVisit = useSaveTimerVisit();

  return useMutation({
    mutationKey: JOB_VISIT_KEYS.updateSummary,
    mutationFn: updateJobVisitSummary,
    onSuccess: (response, variables) => {
      handleApiSuccess(response);
      saveVisit(variables.jobVisitId, response);
    },
    onError: (error) => {
      handleApiError(error);
    },
  });
};

// FUNCTION
export const useDeleteJobVisitSummary = () => {
  const saveVisit = useSaveTimerVisit();

  return useMutation({
    mutationKey: JOB_VISIT_KEYS.deleteSummary,
    mutationFn: deleteJobVisitSummary,
    onSuccess: (response, variables) => {
      handleApiSuccess(response);
      saveVisit(variables, response);
    },
    onError: (error) => {
      handleApiError(error);
    },
  });
};

// Waits until there is a job visit ID
// FUNCTION
export const useGetJobVisitSorLines = (
  jobVisitId: string,
  query: GetJobVisitSorLinesQueryParams,
) =>
  useQuery({
    queryKey: [...JOB_VISIT_KEYS.sorLines, jobVisitId, query],
    queryFn: () => getJobVisitSorLines(jobVisitId, query),
    enabled: Boolean(jobVisitId),
    // The current rows stay on screen while another page or search loads
    placeholderData: keepPreviousData,
  });

// Waits until there is a job visit ID
// FUNCTION
export const useGetJobVisitAvailableSorLines = (
  jobVisitId: string,
  query: GetJobVisitAvailableSorLinesQueryParams,
) =>
  useQuery({
    queryKey: [...JOB_VISIT_KEYS.availableSorLines, jobVisitId, query],
    queryFn: () => getJobVisitAvailableSorLines(jobVisitId, query),
    enabled: Boolean(jobVisitId),
    // The current rows stay on screen while another page or search loads
    placeholderData: keepPreviousData,
  });

// FUNCTION
export const useAddJobVisitSorLines = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: JOB_VISIT_KEYS.addSorLines,
    mutationFn: addJobVisitSorLines,
    onSuccess: (response) => {
      handleApiSuccess(response);
    },
    onError: (error) => {
      handleApiError(error);
    },
    // NOTE: read both lists again after a failure too, as a line may have been added elsewhere
    onSettled: (_response, _error, { jobVisitId }) =>
      Promise.all(
        [
          JOB_VISIT_KEYS.sorLines,
          JOB_VISIT_KEYS.availableSorLines,
          JOB_VISIT_KEYS.histories,
        ].map((key) =>
          queryClient.invalidateQueries({ queryKey: [...key, jobVisitId] }),
        ),
      ),
  });
};

// FUNCTION
export const useUpdateJobVisitSorLine = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: JOB_VISIT_KEYS.updateSorLine,
    mutationFn: updateJobVisitSorLine,
    onSuccess: (response) => {
      handleApiSuccess(response);
    },
    onError: (error) => {
      handleApiError(error);
    },
    // NOTE: read again after a failure too, as the line may have been changed elsewhere
    onSettled: (_response, _error, { jobVisitId }) =>
      Promise.all(
        [JOB_VISIT_KEYS.sorLines, JOB_VISIT_KEYS.histories].map((key) =>
          queryClient.invalidateQueries({ queryKey: [...key, jobVisitId] }),
        ),
      ),
  });
};

// FUNCTION
export const useCompleteJobVisit = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: JOB_VISIT_KEYS.complete,
    mutationFn: completeJobVisit,
    onSuccess: (response) => {
      handleApiSuccess(response);
    },
    onError: (error) => {
      handleApiError(error);
    },
    // NOTE: read again after a failure too, as the visit may have been changed elsewhere
    onSettled: () =>
      Promise.all(
        [JOB_VISIT_KEYS.all, JOB_KEYS.all].map((queryKey) =>
          queryClient.invalidateQueries({ queryKey }),
        ),
      ),
  });
};

// FUNCTION
export const useChangeJobVisitStatus = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: JOB_VISIT_KEYS.changeStatus,
    mutationFn: changeJobVisitStatus,
    onSuccess: (response) => {
      handleApiSuccess(response);
    },
    onError: (error) => {
      handleApiError(error);
    },
    // NOTE: read again after a failure too, as the visit may have been changed elsewhere
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: JOB_VISIT_KEYS.all }),
  });
};

// FUNCTION
export const useRescheduleJobVisit = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: JOB_VISIT_KEYS.reschedule,
    mutationFn: rescheduleJobVisit,
    onSuccess: (response) => {
      handleApiSuccess(response);
    },
    onError: (error) => {
      handleApiError(error);
    },
    // NOTE: read again after a failure too, as the visit may have been changed elsewhere
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: JOB_VISIT_KEYS.all }),
  });
};

// HELPER FUNCTIONS
// Every SOR line of the visit, page by page. null for a job without a contract
const getAllSorLines = async (jobVisitId: string) => {
  const sorLines: JobVisitSorLine[] = [];

  for (let page = 1; ; page += 1) {
    const { data } = await getJobVisitSorLines(jobVisitId, {
      page,
      limit: REPORT_SOR_PAGE_SIZE,
    });

    if (!data.sorLines) return null;

    sorLines.push(...data.sorLines);

    if (!data.pagination?.hasNextPage) return sorLines;
  }
};

// FUNCTION
export const useCreateJobVisitBrandedPdfUploadUrl = () =>
  useMutation({
    mutationKey: JOB_VISIT_KEYS.createBrandedPdfUploadUrl,
    mutationFn: createJobVisitBrandedPdfUploadUrl,
    // NOTE: the error is shown only after the last try fails
    retry: REPORT_UPLOAD_URL_RETRIES,
    onSuccess: (response) => {
      handleApiSuccess(response);
    },
    onError: (error) => {
      handleApiError(error);
    },
  });

// Reads the completed visit and makes its branded PDF
// NOTE: the visit is read here, so its photo links are fresh
// FUNCTION
export const useCreateJobVisitReportPdf = () =>
  useMutation({
    mutationKey: JOB_VISIT_KEYS.createReportPdf,
    mutationFn: async (jobVisitId: string) => {
      const { jobVisit: visit } = (await getJobVisitDetails(jobVisitId)).data;
      const [job, sorLines, { createVisitReportPdf }] = await Promise.all([
        visit.jobDetails
          ? getJobDetails(visit.jobDetails._id).then(({ data }) => data.job)
          : null,
        getAllSorLines(jobVisitId),
        import("@/utils/visitReport"),
      ]);

      return createVisitReportPdf({ visit, job, sorLines });
    },
    onError: (error) => {
      handleApiError(error);
    },
  });

// NOTE: no success toast, because saving the key is the last step
// FUNCTION
export const useUploadJobVisitBrandedPdf = () =>
  useMutation({
    mutationKey: JOB_VISIT_KEYS.uploadBrandedPdf,
    mutationFn: ({ uploadUrl, file }: { uploadUrl: string; file: Blob }) =>
      uploadJobVisitBrandedPdfToS3(uploadUrl, file),
    onError: (error) => {
      handleApiError(error);
    },
  });

// FUNCTION
export const useSubmitJobVisitBrandedPdf = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: JOB_VISIT_KEYS.submitBrandedPdf,
    mutationFn: submitJobVisitBrandedPdf,
    onSuccess: (response) => {
      handleApiSuccess(response);
      return queryClient.invalidateQueries({ queryKey: JOB_VISIT_KEYS.all });
    },
    onError: (error) => {
      handleApiError(error);
    },
  });
};

// NOTE: a mutation, not a query: the link expires after 5 minutes, so a new one is asked for on every click
// FUNCTION
export const useViewJobVisitBrandedPdf = () =>
  useMutation({
    mutationKey: JOB_VISIT_KEYS.viewBrandedPdf,
    mutationFn: getJobVisitBrandedPdf,
    onSuccess: (response) => {
      handleApiSuccess(response);
    },
    onError: (error) => {
      handleApiError(error);
    },
  });

// The whole report of a completed visit: make the PDF, get an upload link, upload, save the key, then open the saved PDF
// NOTE: awaited calls, not mutate callbacks, so the report is still saved if the leader goes to another page
// FUNCTION
export const useCreateJobVisitReport = () => {
  const createPdf = useCreateJobVisitReportPdf();
  const createUploadUrl = useCreateJobVisitBrandedPdfUploadUrl();
  const uploadPdf = useUploadJobVisitBrandedPdf();
  const savePdf = useSubmitJobVisitBrandedPdf();
  const viewPdf = useViewJobVisitBrandedPdf();
  const steps = [createPdf, createUploadUrl, uploadPdf, savePdf];

  // false when the report was not saved. The hooks show the error
  const createReport = async (jobVisitId: string) => {
    try {
      const file = await createPdf.mutateAsync(jobVisitId);
      const { data } = await createUploadUrl.mutateAsync(jobVisitId);
      const { key, uploadUrl } = data.pdfUploadUrl;

      await uploadPdf.mutateAsync({ uploadUrl, file });
      await savePdf.mutateAsync({ jobVisitId, key });
    } catch {
      return false;
    }

    try {
      const { data } = await viewPdf.mutateAsync(jobVisitId);
      openPage(data.pdfUrl);
    } catch {
      // The report is saved, and the visit page can open it
    }

    return true;
  };

  return {
    createReport,
    isPending: viewPdf.isPending || steps.some((step) => step.isPending),
    hasFailed: steps.some((step) => step.isError),
  };
};

// Reads the visit and makes the PDF of one of its variations
// NOTE: the visit is read here, so the variation is the current one and its image links are fresh
// FUNCTION
export const useCreateJobVisitVariationReportPdf = () =>
  useMutation({
    mutationKey: JOB_VISIT_KEYS.createVariationPdf,
    mutationFn: async ({
      jobVisitId,
      variationId,
    }: {
      jobVisitId: string;
      variationId: string;
    }) => {
      const { jobVisit: visit } = (await getJobVisitDetails(jobVisitId)).data;
      const variation = visit.variations.find(({ _id }) => _id === variationId);

      if (!variation)
        throw new Error("The variation is no longer on the visit");

      const [job, { createVariationReportPdf }] = await Promise.all([
        visit.jobDetails
          ? getJobDetails(visit.jobDetails._id).then(({ data }) => data.job)
          : null,
        import("@/utils/visitReport"),
      ]);

      return createVariationReportPdf({ visit, job, variation });
    },
    onError: (error) => {
      handleApiError(error);
    },
  });

// NOTE: no success toast, because saving the key is the last step
// FUNCTION
export const useCreateJobVisitVariationPdfUploadUrl = () =>
  useMutation({
    mutationKey: JOB_VISIT_KEYS.createVariationPdfUploadUrl,
    mutationFn: createJobVisitVariationPdfUploadUrl,
    onError: (error) => {
      handleApiError(error);
    },
  });

// NOTE: no success toast, because saving the key is the last step
// FUNCTION
export const useUploadJobVisitVariationPdf = () =>
  useMutation({
    mutationKey: JOB_VISIT_KEYS.uploadVariationPdf,
    mutationFn: ({ uploadUrl, file }: { uploadUrl: string; file: Blob }) =>
      uploadJobVisitVariationPdfToS3(uploadUrl, file),
    onError: (error) => {
      handleApiError(error);
    },
  });

// FUNCTION
export const useSubmitJobVisitVariationPdf = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: JOB_VISIT_KEYS.submitVariationPdf,
    mutationFn: submitJobVisitVariationPdf,
    onSuccess: (response) => {
      handleApiSuccess(response);
    },
    onError: (error) => {
      handleApiError(error);
    },
    // NOTE: read again after a failure too, as the variation may have been changed or deleted by the leader
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: JOB_VISIT_KEYS.all }),
  });
};

// The whole PDF of a variation: make it, get an upload link, upload, then save the key
// NOTE: awaited calls, not mutate callbacks, so the PDF is still saved if the planner chooses another variation
// FUNCTION
export const useCreateJobVisitVariationReport = () => {
  const createPdf = useCreateJobVisitVariationReportPdf();
  const createUploadUrl = useCreateJobVisitVariationPdfUploadUrl();
  const uploadPdf = useUploadJobVisitVariationPdf();
  const savePdf = useSubmitJobVisitVariationPdf();
  const steps = [createPdf, createUploadUrl, uploadPdf, savePdf];

  // false when the PDF was not saved. The hooks show the error
  const createReport = async (ids: {
    jobVisitId: string;
    variationId: string;
  }) => {
    try {
      const file = await createPdf.mutateAsync(ids);
      const { data } = await createUploadUrl.mutateAsync(ids);
      const { key, uploadUrl } = data.pdfUploadUrl;

      await uploadPdf.mutateAsync({ uploadUrl, file });
      await savePdf.mutateAsync({ ...ids, key });
    } catch {
      return false;
    }

    return true;
  };

  return {
    createReport,
    isPending: steps.some((step) => step.isPending),
  };
};

// FUNCTION
export const useUnblockJobVisit = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: JOB_VISIT_KEYS.unblock,
    mutationFn: unblockJobVisit,
    onSuccess: (response) => {
      handleApiSuccess(response);
      return queryClient.invalidateQueries({ queryKey: JOB_VISIT_KEYS.all });
    },
    onError: (error) => {
      handleApiError(error);
    },
  });
};

// FUNCTION
export const useChangeJobVisitTimes = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: JOB_VISIT_KEYS.changeTimes,
    mutationFn: changeJobVisitTimes,
    onSuccess: (response) => {
      handleApiSuccess(response);
    },
    onError: (error) => {
      handleApiError(error);
    },
    // NOTE: read again after a failure too, as the visit may have been changed elsewhere
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: JOB_VISIT_KEYS.all }),
  });
};

// NOTE: under JOB_VISIT_KEYS.all, so a change of a visit reads its history again
// FUNCTION
export const useGetJobVisitHistories = (
  jobVisitId: string,
  query: GetJobVisitHistoriesQueryParams,
) =>
  useQuery({
    queryKey: [...JOB_VISIT_KEYS.histories, jobVisitId, query],
    queryFn: () => getJobVisitHistories(jobVisitId, query),
    enabled: Boolean(jobVisitId),
    // NOTE: other people change the visit too, so it is read again every time it is shown
    staleTime: 0,
    // The current entries stay on screen while another page loads
    placeholderData: keepPreviousData,
  });

// FUNCTION
export const useGetJobVisitVariations = (
  jobVisitId: string,
  query: GetJobVisitVariationsQuery,
) =>
  useQuery({
    queryKey: [...JOB_VISIT_KEYS.variations, jobVisitId, query],
    queryFn: () => getJobVisitVariations(jobVisitId, query),
    enabled: Boolean(jobVisitId),
    // NOTE: the gang changes them too and the image URLs expire, so they are read again every time they are shown
    staleTime: 0,
    // The current variations stay on screen while another page loads
    placeholderData: keepPreviousData,
  });

// FUNCTION
export const useGetAllJobVisitVariations = (
  query: ListAllJobVisitVariationsQuery,
) =>
  useQuery({
    queryKey: [...JOB_VISIT_KEYS.allVariations, query],
    queryFn: () => getAllJobVisitVariations(query),
    // NOTE: which variations can take a visit changes, so they are read again every time they are shown
    staleTime: 0,
    // The current variations stay on screen while another page or search loads
    placeholderData: keepPreviousData,
  });

// FUNCTION
export const useApproveJobVisitTimeSheet = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: JOB_VISIT_KEYS.approveTimeSheet,
    mutationFn: approveJobVisitTimeSheet,
    onSuccess: (response) => {
      handleApiSuccess(response);
    },
    onError: (error) => {
      handleApiError(error);
    },
    // NOTE: read again after a failure too, as the visit may have been changed elsewhere
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: JOB_VISIT_KEYS.all }),
  });
};

// IMPORTS
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import { JOB_KEYS } from "@/hooks/useJobHook";
import type { ListJobVisitsQuery } from "@/response-types/jobVisitResponseType";
import {
  createJobVisit,
  deleteJobVisit,
  getJobVisitDetails,
  getJobVisits,
  updateJobVisit,
} from "@/services/jobVisitService";
import { handleApiError } from "@/utils/apiError";
import { handleApiSuccess } from "@/utils/apiSuccess";

// CONSTANTS
// Every job visit key lives here, so any other code reuses it from this object
export const JOB_VISIT_KEYS = {
  all: ["jobVisits"],
  list: ["jobVisits", "list"],
  details: ["jobVisits", "details"],
  update: ["jobVisits", "update"],
  delete: ["jobVisits", "delete"],
  create: ["jobVisits", "create"],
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

// Waits until there is a job visit ID
// FUNCTION
export const useGetJobVisitDetails = (jobVisitId: string) =>
  useQuery({
    queryKey: [...JOB_VISIT_KEYS.details, jobVisitId],
    queryFn: () => getJobVisitDetails(jobVisitId),
    enabled: Boolean(jobVisitId),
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

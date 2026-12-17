// IMPORTS
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import { JOB_KEYS } from "@/hooks/useJobHook";
import type { ListJobVisitsQuery } from "@/response-types/jobVisitResponseType";
import { createJobVisit, getJobVisits } from "@/services/jobVisitService";
import { handleApiError } from "@/utils/apiError";
import { handleApiSuccess } from "@/utils/apiSuccess";

// CONSTANTS
// Every job visit key lives here, so any other code reuses it from this object
export const JOB_VISIT_KEYS = {
  all: ["jobVisits"],
  list: ["jobVisits", "list"],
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

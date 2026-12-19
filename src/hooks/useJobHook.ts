// IMPORTS
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import type {
  GetJobsQueryParams,
  GetTodayJobsQueryParams,
} from "@/response-types/jobResponseType";
import {
  assignGangToJob,
  createJob,
  deleteJob,
  getJobDetails,
  getGangJobStats,
  getJobs,
  getJobStats,
  getTodayJobs,
  reassignJobGang,
  unassignJobGang,
  updateJob,
} from "@/services/jobService";
import { handleApiError } from "@/utils/apiError";
import { handleApiSuccess } from "@/utils/apiSuccess";

// CONSTANTS
// Every job key lives here, so any other code reuses it from this object
export const JOB_KEYS = {
  all: ["jobs"],
  create: ["jobs", "create"],
  list: ["jobs", "list"],
  today: ["jobs", "today"],
  details: ["jobs", "details"],
  stats: ["jobs", "stats"],
  gangStats: ["jobs", "gangStats"],
  update: ["jobs", "update"],
  assignGang: ["jobs", "assignGang"],
  reassignGang: ["jobs", "reassignGang"],
  unassignGang: ["jobs", "unassignGang"],
  delete: ["jobs", "delete"],
} as const;

// NOTE: errors are shown by the query cache in src/lib/queryClient.ts, so a query has no error handling of its own
// FUNCTION
export const useGetJobs = (
  query: GetJobsQueryParams = {},
  {
    enabled = true,
    fetchAllPages = false,
  }: { enabled?: boolean; fetchAllPages?: boolean } = {},
) =>
  useQuery({
    queryKey: fetchAllPages
      ? [...JOB_KEYS.list, query, "all-pages"]
      : [...JOB_KEYS.list, query],
    queryFn: async () => {
      const firstPage = await getJobs(
        fetchAllPages ? { ...query, page: 1 } : query,
      );

      if (!fetchAllPages || !firstPage.data.pagination.hasNextPage) {
        return firstPage;
      }

      const remainingPages = await Promise.all(
        Array.from(
          { length: firstPage.data.pagination.totalPages - 1 },
          (_, index) => getJobs({ ...query, page: index + 2 }),
        ),
      );

      return {
        ...firstPage,
        data: {
          ...firstPage.data,
          jobs: [
            ...firstPage.data.jobs,
            ...remainingPages.flatMap(({ data }) => data.jobs),
          ],
        },
      };
    },
    // The current rows stay on screen while another page or filter loads
    placeholderData: keepPreviousData,
    enabled,
  });

// Waits until there is a job ID
// FUNCTION
export const useGetJobDetails = (jobId: string) =>
  useQuery({
    queryKey: [...JOB_KEYS.details, jobId],
    queryFn: () => getJobDetails(jobId),
    enabled: Boolean(jobId),
  });

// FUNCTION
export const useGetJobStats = () =>
  useQuery({
    queryKey: JOB_KEYS.stats,
    queryFn: getJobStats,
  });

// FUNCTION
export const useCreateJob = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: JOB_KEYS.create,
    mutationFn: createJob,
    onSuccess: (response) => {
      handleApiSuccess(response);
      queryClient.invalidateQueries({ queryKey: JOB_KEYS.all });
    },
    onError: (error) => {
      handleApiError(error);
    },
  });
};

// FUNCTION
export const useUpdateJob = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: JOB_KEYS.update,
    mutationFn: updateJob,
    onSuccess: (response) => {
      handleApiSuccess(response);
      // NOTE: returned, so the mutation stays pending until the new data is in
      return queryClient.invalidateQueries({ queryKey: JOB_KEYS.all });
    },
    onError: (error) => {
      handleApiError(error);
    },
  });
};

// FUNCTION
export const useAssignGangToJob = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: JOB_KEYS.assignGang,
    mutationFn: assignGangToJob,
    onSuccess: (response) => {
      handleApiSuccess(response);
      return queryClient.invalidateQueries({ queryKey: JOB_KEYS.all });
    },
    onError: (error) => {
      handleApiError(error);
    },
  });
};

// FUNCTION
export const useReassignJobGang = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: JOB_KEYS.reassignGang,
    mutationFn: reassignJobGang,
    onSuccess: (response) => {
      handleApiSuccess(response);
      return queryClient.invalidateQueries({ queryKey: JOB_KEYS.all });
    },
    onError: (error) => {
      handleApiError(error);
    },
  });
};

// FUNCTION
export const useUnassignJobGang = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: JOB_KEYS.unassignGang,
    mutationFn: unassignJobGang,
    onSuccess: (response) => {
      handleApiSuccess(response);
      return queryClient.invalidateQueries({ queryKey: JOB_KEYS.all });
    },
    onError: (error) => {
      handleApiError(error);
    },
  });
};

// FUNCTION
export const useDeleteJob = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: JOB_KEYS.delete,
    mutationFn: deleteJob,
    onSuccess: (response) => {
      handleApiSuccess(response);
      // NOTE: not the details, because the deleted job's details no longer exist
      return Promise.all([
        queryClient.invalidateQueries({ queryKey: JOB_KEYS.list }),
        queryClient.invalidateQueries({ queryKey: JOB_KEYS.stats }),
      ]);
    },
    onError: (error) => {
      handleApiError(error);
    },
  });
};

// The jobs with a visit today for the signed-in operative's gang
// FUNCTION
export const useGetTodayJobs = (query: GetTodayJobsQueryParams = {}) =>
  useQuery({
    queryKey: [...JOB_KEYS.today, query],
    queryFn: () => getTodayJobs(query),
    placeholderData: keepPreviousData,
  });

// Waits until there is a gang ID
// FUNCTION
export const useGetGangJobStats = (gangId: string | undefined) =>
  useQuery({
    queryKey: [...JOB_KEYS.gangStats, gangId],
    queryFn: () => getGangJobStats(gangId as string),
    enabled: Boolean(gangId),
  });

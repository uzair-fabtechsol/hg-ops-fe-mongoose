// IMPORTS
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import type { GetSorLinesQueryParams } from "@/response-types/sorLineResponseType";
import {
  createSorLine,
  deleteSorLine,
  getSorLines,
  updateSorLine,
} from "@/services/sorLineService";
import { handleApiError } from "@/utils/apiError";
import { handleApiSuccess } from "@/utils/apiSuccess";

// CONSTANTS
// Every SOR line key lives here, so any other code reuses it from this object
export const SOR_LINE_KEYS = {
  all: ["sorLines"],
  create: ["sorLines", "create"],
  list: ["sorLines", "list"],
  update: ["sorLines", "update"],
  delete: ["sorLines", "delete"],
} as const;

// NOTE: errors are shown by the query cache in src/lib/queryClient.ts, so a query has no error handling of its own
// FUNCTION
export const useGetSorLines = (
  query: GetSorLinesQueryParams = {},
  { enabled = true } = {},
) =>
  useQuery({
    queryKey: [...SOR_LINE_KEYS.list, query],
    queryFn: () => getSorLines(query),
    // The current rows stay on screen while another page or filter loads
    placeholderData: keepPreviousData,
    enabled,
  });

// FUNCTION
export const useCreateSorLine = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: SOR_LINE_KEYS.create,
    mutationFn: createSorLine,
    onSuccess: (response) => {
      handleApiSuccess(response);
      queryClient.invalidateQueries({ queryKey: SOR_LINE_KEYS.all });
    },
    onError: (error) => {
      handleApiError(error);
    },
  });
};

// FUNCTION
export const useUpdateSorLine = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: SOR_LINE_KEYS.update,
    mutationFn: updateSorLine,
    onSuccess: (response) => {
      handleApiSuccess(response);
      queryClient.invalidateQueries({ queryKey: SOR_LINE_KEYS.all });
    },
    onError: (error) => {
      handleApiError(error);
    },
  });
};

// FUNCTION
export const useDeleteSorLine = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: SOR_LINE_KEYS.delete,
    mutationFn: deleteSorLine,
    onSuccess: (response) => {
      handleApiSuccess(response);
      queryClient.invalidateQueries({ queryKey: SOR_LINE_KEYS.all });
    },
    onError: (error) => {
      handleApiError(error);
    },
  });
};

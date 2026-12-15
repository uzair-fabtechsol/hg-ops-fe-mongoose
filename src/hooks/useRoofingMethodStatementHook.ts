// IMPORTS
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import type { GetRoofingMethodStatementsQueryParams } from "@/response-types/roofingMethodStatementResponseType";
import {
  createRoofingMethodStatement,
  deleteRoofingMethodStatement,
  getRoofingMethodStatements,
  updateRoofingMethodStatement,
} from "@/services/roofingMethodStatementService";
import { handleApiError } from "@/utils/apiError";
import { handleApiSuccess } from "@/utils/apiSuccess";

// CONSTANTS
// Every roofing method statement key lives here, so any other code reuses it from this object
export const ROOFING_METHOD_STATEMENT_KEYS = {
  all: ["roofingMethodStatements"],
  create: ["roofingMethodStatements", "create"],
  list: ["roofingMethodStatements", "list"],
  update: ["roofingMethodStatements", "update"],
  delete: ["roofingMethodStatements", "delete"],
} as const;

// NOTE: errors are shown by the query cache in src/lib/queryClient.ts, so a query has no error handling of its own
// FUNCTION
export const useGetRoofingMethodStatements = (
  query: GetRoofingMethodStatementsQueryParams = {},
) =>
  useQuery({
    queryKey: [...ROOFING_METHOD_STATEMENT_KEYS.list, query],
    queryFn: () => getRoofingMethodStatements(query),
    // The current cards stay on screen while another page or filter loads
    placeholderData: keepPreviousData,
  });

// FUNCTION
export const useCreateRoofingMethodStatement = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ROOFING_METHOD_STATEMENT_KEYS.create,
    mutationFn: createRoofingMethodStatement,
    onSuccess: (response) => {
      handleApiSuccess(response);
      queryClient.invalidateQueries({
        queryKey: ROOFING_METHOD_STATEMENT_KEYS.all,
      });
    },
    onError: (error) => {
      handleApiError(error);
    },
  });
};

// FUNCTION
export const useUpdateRoofingMethodStatement = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ROOFING_METHOD_STATEMENT_KEYS.update,
    mutationFn: updateRoofingMethodStatement,
    onSuccess: (response) => {
      handleApiSuccess(response);
      queryClient.invalidateQueries({
        queryKey: ROOFING_METHOD_STATEMENT_KEYS.all,
      });
    },
    onError: (error) => {
      handleApiError(error);
    },
  });
};

// FUNCTION
export const useDeleteRoofingMethodStatement = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ROOFING_METHOD_STATEMENT_KEYS.delete,
    mutationFn: deleteRoofingMethodStatement,
    onSuccess: (response) => {
      handleApiSuccess(response);
      // NOTE: returned, so the mutation stays pending until the new list is in. The deleted card is never clickable again.
      return queryClient.invalidateQueries({
        queryKey: ROOFING_METHOD_STATEMENT_KEYS.all,
      });
    },
    onError: (error) => {
      handleApiError(error);
    },
  });
};

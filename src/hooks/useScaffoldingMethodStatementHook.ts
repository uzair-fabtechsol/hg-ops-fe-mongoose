// IMPORTS
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import type { GetScaffoldingMethodStatementsQueryParams } from "@/response-types/scaffoldingMethodStatementResponseType";
import {
  createScaffoldingMethodStatement,
  deleteScaffoldingMethodStatement,
  getScaffoldingMethodStatements,
  updateScaffoldingMethodStatement,
} from "@/services/scaffoldingMethodStatementService";
import { handleApiError } from "@/utils/apiError";
import { handleApiSuccess } from "@/utils/apiSuccess";

// CONSTANTS
// Every scaffolding method statement key lives here, so any other code reuses it from this object
export const SCAFFOLDING_METHOD_STATEMENT_KEYS = {
  all: ["scaffoldingMethodStatements"],
  create: ["scaffoldingMethodStatements", "create"],
  list: ["scaffoldingMethodStatements", "list"],
  update: ["scaffoldingMethodStatements", "update"],
  delete: ["scaffoldingMethodStatements", "delete"],
} as const;

// NOTE: errors are shown by the query cache in src/lib/queryClient.ts, so a query has no error handling of its own
// FUNCTION
export const useGetScaffoldingMethodStatements = (
  query: GetScaffoldingMethodStatementsQueryParams = {},
) =>
  useQuery({
    queryKey: [...SCAFFOLDING_METHOD_STATEMENT_KEYS.list, query],
    queryFn: () => getScaffoldingMethodStatements(query),
    // The current cards stay on screen while another page or filter loads
    placeholderData: keepPreviousData,
  });

// FUNCTION
export const useCreateScaffoldingMethodStatement = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: SCAFFOLDING_METHOD_STATEMENT_KEYS.create,
    mutationFn: createScaffoldingMethodStatement,
    onSuccess: (response) => {
      handleApiSuccess(response);
      queryClient.invalidateQueries({
        queryKey: SCAFFOLDING_METHOD_STATEMENT_KEYS.all,
      });
    },
    onError: (error) => {
      handleApiError(error);
    },
  });
};

// FUNCTION
export const useUpdateScaffoldingMethodStatement = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: SCAFFOLDING_METHOD_STATEMENT_KEYS.update,
    mutationFn: updateScaffoldingMethodStatement,
    onSuccess: (response) => {
      handleApiSuccess(response);
      queryClient.invalidateQueries({
        queryKey: SCAFFOLDING_METHOD_STATEMENT_KEYS.all,
      });
    },
    onError: (error) => {
      handleApiError(error);
    },
  });
};

// FUNCTION
export const useDeleteScaffoldingMethodStatement = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: SCAFFOLDING_METHOD_STATEMENT_KEYS.delete,
    mutationFn: deleteScaffoldingMethodStatement,
    onSuccess: (response) => {
      handleApiSuccess(response);
      // NOTE: returned, so the mutation stays pending until the new list is in. The deleted card is never clickable again.
      return queryClient.invalidateQueries({
        queryKey: SCAFFOLDING_METHOD_STATEMENT_KEYS.all,
      });
    },
    onError: (error) => {
      handleApiError(error);
    },
  });
};

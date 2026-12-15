// IMPORTS
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import type { GetPriorityRulesQueryParams } from "@/response-types/priorityRuleResponseType";
import {
  createPriorityRule,
  deletePriorityRule,
  getPriorityRuleDetails,
  getPriorityRules,
  updatePriorityRule,
} from "@/services/priorityRuleService";
import { handleApiError } from "@/utils/apiError";
import { handleApiSuccess } from "@/utils/apiSuccess";

// CONSTANTS
// Every priority rule key lives here, so any other code reuses it from this object
export const PRIORITY_RULE_KEYS = {
  all: ["priorityRules"],
  create: ["priorityRules", "create"],
  list: ["priorityRules", "list"],
  details: ["priorityRules", "details"],
  update: ["priorityRules", "update"],
  delete: ["priorityRules", "delete"],
} as const;

// NOTE: errors are shown by the query cache in src/lib/queryClient.ts, so a query has no error handling of its own
// FUNCTION
export const useGetPriorityRules = (query: GetPriorityRulesQueryParams = {}) =>
  useQuery({
    queryKey: [...PRIORITY_RULE_KEYS.list, query],
    queryFn: () => getPriorityRules(query),
    // The current cards stay on screen while another page or filter loads
    placeholderData: keepPreviousData,
  });

// FUNCTION
export const useGetPriorityRuleDetails = (priorityRuleId: string) =>
  useQuery({
    queryKey: [...PRIORITY_RULE_KEYS.details, priorityRuleId],
    queryFn: () => getPriorityRuleDetails(priorityRuleId),
  });

// FUNCTION
export const useCreatePriorityRule = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: PRIORITY_RULE_KEYS.create,
    mutationFn: createPriorityRule,
    onSuccess: (response) => {
      handleApiSuccess(response);
      queryClient.invalidateQueries({ queryKey: PRIORITY_RULE_KEYS.all });
    },
    onError: (error) => {
      handleApiError(error);
    },
  });
};

// FUNCTION
export const useUpdatePriorityRule = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: PRIORITY_RULE_KEYS.update,
    mutationFn: updatePriorityRule,
    onSuccess: (response) => {
      handleApiSuccess(response);
      queryClient.invalidateQueries({ queryKey: PRIORITY_RULE_KEYS.all });
    },
    onError: (error) => {
      handleApiError(error);
    },
  });
};

// FUNCTION
export const useDeletePriorityRule = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: PRIORITY_RULE_KEYS.delete,
    mutationFn: deletePriorityRule,
    onSuccess: (response) => {
      handleApiSuccess(response);
      queryClient.invalidateQueries({ queryKey: PRIORITY_RULE_KEYS.all });
    },
    onError: (error) => {
      handleApiError(error);
    },
  });
};

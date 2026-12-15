// IMPORTS
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import type { GetVariationRulesQueryParams } from "@/response-types/variationRuleResponseType";
import {
  createVariationRule,
  deleteVariationRule,
  getVariationRules,
  updateVariationRule,
  updateVariationRuleStatus,
} from "@/services/variationRuleService";
import { handleApiError } from "@/utils/apiError";
import { handleApiSuccess } from "@/utils/apiSuccess";

// CONSTANTS
// Every variation rule key lives here, so any other code reuses it from this object
export const VARIATION_RULE_KEYS = {
  all: ["variationRules"],
  create: ["variationRules", "create"],
  list: ["variationRules", "list"],
  update: ["variationRules", "update"],
  updateStatus: ["variationRules", "updateStatus"],
  delete: ["variationRules", "delete"],
} as const;

// NOTE: errors are shown by the query cache in src/lib/queryClient.ts, so a query has no error handling of its own
// FUNCTION
export const useGetVariationRules = (
  query: GetVariationRulesQueryParams = {},
) =>
  useQuery({
    queryKey: [...VARIATION_RULE_KEYS.list, query],
    queryFn: () => getVariationRules(query),
    // The current cards stay on screen while another page or filter loads
    placeholderData: keepPreviousData,
  });

// FUNCTION
export const useCreateVariationRule = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: VARIATION_RULE_KEYS.create,
    mutationFn: createVariationRule,
    onSuccess: (response) => {
      handleApiSuccess(response);
      queryClient.invalidateQueries({ queryKey: VARIATION_RULE_KEYS.all });
    },
    onError: (error) => {
      handleApiError(error);
    },
  });
};

// FUNCTION
export const useUpdateVariationRule = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: VARIATION_RULE_KEYS.update,
    mutationFn: updateVariationRule,
    onSuccess: (response) => {
      handleApiSuccess(response);
      queryClient.invalidateQueries({ queryKey: VARIATION_RULE_KEYS.all });
    },
    onError: (error) => {
      handleApiError(error);
    },
  });
};

// FUNCTION
export const useUpdateVariationRuleStatus = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: VARIATION_RULE_KEYS.updateStatus,
    mutationFn: updateVariationRuleStatus,
    onSuccess: (response) => {
      handleApiSuccess(response);
      queryClient.invalidateQueries({ queryKey: VARIATION_RULE_KEYS.all });
    },
    onError: (error) => {
      handleApiError(error);
    },
  });
};

// FUNCTION
export const useDeleteVariationRule = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: VARIATION_RULE_KEYS.delete,
    mutationFn: deleteVariationRule,
    onSuccess: (response) => {
      handleApiSuccess(response);
      queryClient.invalidateQueries({ queryKey: VARIATION_RULE_KEYS.all });
    },
    onError: (error) => {
      handleApiError(error);
    },
  });
};

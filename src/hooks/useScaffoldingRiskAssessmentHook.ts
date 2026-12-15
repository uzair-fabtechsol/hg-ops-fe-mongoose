// IMPORTS
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import type { GetScaffoldingRiskAssessmentsQueryParams } from "@/response-types/scaffoldingRiskAssessmentResponseType";
import {
  createScaffoldingRiskAssessment,
  deleteScaffoldingRiskAssessment,
  getScaffoldingRiskAssessments,
  updateScaffoldingRiskAssessment,
} from "@/services/scaffoldingRiskAssessmentService";
import { handleApiError } from "@/utils/apiError";
import { handleApiSuccess } from "@/utils/apiSuccess";

// CONSTANTS
// Every scaffolding risk assessment key lives here, so any other code reuses it from this object
export const SCAFFOLDING_RISK_ASSESSMENT_KEYS = {
  all: ["scaffoldingRiskAssessments"],
  create: ["scaffoldingRiskAssessments", "create"],
  list: ["scaffoldingRiskAssessments", "list"],
  update: ["scaffoldingRiskAssessments", "update"],
  delete: ["scaffoldingRiskAssessments", "delete"],
} as const;

// NOTE: errors are shown by the query cache in src/lib/queryClient.ts, so a query has no error handling of its own
// FUNCTION
export const useGetScaffoldingRiskAssessments = (
  query: GetScaffoldingRiskAssessmentsQueryParams = {},
) =>
  useQuery({
    queryKey: [...SCAFFOLDING_RISK_ASSESSMENT_KEYS.list, query],
    queryFn: () => getScaffoldingRiskAssessments(query),
    // The current cards stay on screen while another page or filter loads
    placeholderData: keepPreviousData,
  });

// FUNCTION
export const useCreateScaffoldingRiskAssessment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: SCAFFOLDING_RISK_ASSESSMENT_KEYS.create,
    mutationFn: createScaffoldingRiskAssessment,
    onSuccess: (response) => {
      handleApiSuccess(response);
      queryClient.invalidateQueries({
        queryKey: SCAFFOLDING_RISK_ASSESSMENT_KEYS.all,
      });
    },
    onError: (error) => {
      handleApiError(error);
    },
  });
};

// FUNCTION
export const useUpdateScaffoldingRiskAssessment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: SCAFFOLDING_RISK_ASSESSMENT_KEYS.update,
    mutationFn: updateScaffoldingRiskAssessment,
    onSuccess: (response) => {
      handleApiSuccess(response);
      queryClient.invalidateQueries({
        queryKey: SCAFFOLDING_RISK_ASSESSMENT_KEYS.all,
      });
    },
    onError: (error) => {
      handleApiError(error);
    },
  });
};

// FUNCTION
export const useDeleteScaffoldingRiskAssessment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: SCAFFOLDING_RISK_ASSESSMENT_KEYS.delete,
    mutationFn: deleteScaffoldingRiskAssessment,
    onSuccess: (response) => {
      handleApiSuccess(response);
      // NOTE: returned, so the mutation stays pending until the new list is in. The deleted card is never clickable again.
      return queryClient.invalidateQueries({
        queryKey: SCAFFOLDING_RISK_ASSESSMENT_KEYS.all,
      });
    },
    onError: (error) => {
      handleApiError(error);
    },
  });
};

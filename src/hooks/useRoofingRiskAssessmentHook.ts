// IMPORTS
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import type { GetRoofingRiskAssessmentsQueryParams } from "@/response-types/roofingRiskAssessmentResponseType";
import {
  createRoofingRiskAssessment,
  deleteRoofingRiskAssessment,
  getRoofingRiskAssessments,
  updateRoofingRiskAssessment,
} from "@/services/roofingRiskAssessmentService";
import { handleApiError } from "@/utils/apiError";
import { handleApiSuccess } from "@/utils/apiSuccess";

// CONSTANTS
// Every roofing risk assessment key lives here, so any other code reuses it from this object
export const ROOFING_RISK_ASSESSMENT_KEYS = {
  all: ["roofingRiskAssessments"],
  create: ["roofingRiskAssessments", "create"],
  list: ["roofingRiskAssessments", "list"],
  update: ["roofingRiskAssessments", "update"],
  delete: ["roofingRiskAssessments", "delete"],
} as const;

// NOTE: errors are shown by the query cache in src/lib/queryClient.ts, so a query has no error handling of its own
// FUNCTION
export const useGetRoofingRiskAssessments = (
  query: GetRoofingRiskAssessmentsQueryParams = {},
) =>
  useQuery({
    queryKey: [...ROOFING_RISK_ASSESSMENT_KEYS.list, query],
    queryFn: () => getRoofingRiskAssessments(query),
    // The current cards stay on screen while another page or filter loads
    placeholderData: keepPreviousData,
  });

// FUNCTION
export const useCreateRoofingRiskAssessment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ROOFING_RISK_ASSESSMENT_KEYS.create,
    mutationFn: createRoofingRiskAssessment,
    onSuccess: (response) => {
      handleApiSuccess(response);
      queryClient.invalidateQueries({
        queryKey: ROOFING_RISK_ASSESSMENT_KEYS.all,
      });
    },
    onError: (error) => {
      handleApiError(error);
    },
  });
};

// FUNCTION
export const useUpdateRoofingRiskAssessment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ROOFING_RISK_ASSESSMENT_KEYS.update,
    mutationFn: updateRoofingRiskAssessment,
    onSuccess: (response) => {
      handleApiSuccess(response);
      queryClient.invalidateQueries({
        queryKey: ROOFING_RISK_ASSESSMENT_KEYS.all,
      });
    },
    onError: (error) => {
      handleApiError(error);
    },
  });
};

// FUNCTION
export const useDeleteRoofingRiskAssessment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ROOFING_RISK_ASSESSMENT_KEYS.delete,
    mutationFn: deleteRoofingRiskAssessment,
    onSuccess: (response) => {
      handleApiSuccess(response);
      // NOTE: returned, so the mutation stays pending until the new list is in. The deleted card is never clickable again.
      return queryClient.invalidateQueries({
        queryKey: ROOFING_RISK_ASSESSMENT_KEYS.all,
      });
    },
    onError: (error) => {
      handleApiError(error);
    },
  });
};

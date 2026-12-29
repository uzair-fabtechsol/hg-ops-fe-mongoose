// IMPORTS
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import { JOB_VISIT_KEYS } from "@/hooks/useJobVisitHook";
import { STOCK_MOVEMENT_KEYS } from "@/hooks/useStockMovementHook";
import type { GetVanStocksQueryParams } from "@/response-types/vanStockResponseType";
import {
  correctVanStock,
  getVanStocks,
  recordMaterialUsage,
  restockVan,
} from "@/services/vanStockService";
import { handleApiError } from "@/utils/apiError";
import { handleApiSuccess } from "@/utils/apiSuccess";
import { clearMaterialsDraft } from "@/utils/materialsDraft";

// CONSTANTS
// Every van stock key lives here, so any other code reuses it from this object
export const VAN_STOCK_KEYS = {
  all: ["vanStocks"],
  list: ["vanStocks", "list"],
  restock: ["vanStocks", "restock"],
  correct: ["vanStocks", "correct"],
  use: ["vanStocks", "use"],
} as const;

// NOTE: errors are shown by the query cache in src/lib/queryClient.ts, so a query has no error handling of its own
// FUNCTION
export const useGetVanStocks = (query: GetVanStocksQueryParams = {}) =>
  useQuery({
    queryKey: [...VAN_STOCK_KEYS.list, query],
    queryFn: () => getVanStocks(query),
    // The current rows stay on screen while another page or filter loads
    placeholderData: keepPreviousData,
  });

// FUNCTION
export const useRestockVan = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: VAN_STOCK_KEYS.restock,
    mutationFn: restockVan,
    onSuccess: (response) => {
      handleApiSuccess(response);
      queryClient.invalidateQueries({ queryKey: VAN_STOCK_KEYS.all });
      queryClient.invalidateQueries({ queryKey: STOCK_MOVEMENT_KEYS.all });
    },
    onError: (error) => {
      handleApiError(error);
      // NOTE: a 409 means the count on screen is out of date
      queryClient.invalidateQueries({ queryKey: VAN_STOCK_KEYS.all });
    },
  });
};

// FUNCTION
export const useCorrectVanStock = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: VAN_STOCK_KEYS.correct,
    mutationFn: correctVanStock,
    onSuccess: (response) => {
      handleApiSuccess(response);
      queryClient.invalidateQueries({ queryKey: VAN_STOCK_KEYS.all });
      queryClient.invalidateQueries({ queryKey: STOCK_MOVEMENT_KEYS.all });
    },
    onError: (error) => {
      handleApiError(error);
      // NOTE: a 409 means the count on screen is out of date
      queryClient.invalidateQueries({ queryKey: VAN_STOCK_KEYS.all });
    },
  });
};

// FUNCTION
export const useRecordMaterialUsage = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: VAN_STOCK_KEYS.use,
    mutationFn: recordMaterialUsage,
    onSuccess: (response, { jobVisitId }) => {
      handleApiSuccess(response);
      // NOTE: cleared here, as this runs even if the screen was left while saving, so it is not sent twice
      clearMaterialsDraft(jobVisitId);
      queryClient.invalidateQueries({ queryKey: VAN_STOCK_KEYS.all });
      queryClient.invalidateQueries({ queryKey: STOCK_MOVEMENT_KEYS.all });
      queryClient.invalidateQueries({
        queryKey: [...JOB_VISIT_KEYS.histories, jobVisitId],
      });
      // Still saving until the visit shows what was recorded
      return queryClient.invalidateQueries({
        queryKey: JOB_VISIT_KEYS.details,
      });
    },
    onError: (error) => {
      handleApiError(error);
      // NOTE: a 409 means the count on screen is out of date
      queryClient.invalidateQueries({ queryKey: VAN_STOCK_KEYS.all });
      // It may already be recorded, for example by the person covering the leader
      queryClient.invalidateQueries({ queryKey: JOB_VISIT_KEYS.details });
    },
  });
};

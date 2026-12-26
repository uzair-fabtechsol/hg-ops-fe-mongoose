// IMPORTS
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import { STOCK_MOVEMENT_KEYS } from "@/hooks/useStockMovementHook";
import { VAN_STOCK_KEYS } from "@/hooks/useVanStockHook";
import type { GetVansQueryParams } from "@/response-types/vanResponseType";
import {
  createVan,
  deleteVan,
  getVan,
  getVans,
  updateVan,
} from "@/services/vanService";
import { handleApiError } from "@/utils/apiError";
import { handleApiSuccess } from "@/utils/apiSuccess";

// CONSTANTS
// Every van key lives here, so any other code reuses it from this object
export const VAN_KEYS = {
  all: ["vans"],
  create: ["vans", "create"],
  list: ["vans", "list"],
  details: ["vans", "details"],
  update: ["vans", "update"],
  delete: ["vans", "delete"],
} as const;

// NOTE: errors are shown by the query cache in src/lib/queryClient.ts, so a query has no error handling of its own
// FUNCTION
export const useGetVans = (query: GetVansQueryParams = {}) =>
  useQuery({
    queryKey: [...VAN_KEYS.list, query],
    queryFn: () => getVans(query),
    // The current rows stay on screen while another page or filter loads
    placeholderData: keepPreviousData,
  });

// Waits until there is a van ID
// FUNCTION
export const useGetVan = (vanId: string) =>
  useQuery({
    queryKey: [...VAN_KEYS.details, vanId],
    queryFn: () => getVan(vanId),
    enabled: Boolean(vanId),
  });

// FUNCTION
export const useCreateVan = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: VAN_KEYS.create,
    mutationFn: createVan,
    onSuccess: (response) => {
      handleApiSuccess(response);
      queryClient.invalidateQueries({ queryKey: VAN_KEYS.all });
    },
    onError: (error) => {
      handleApiError(error);
    },
  });
};

// FUNCTION
export const useUpdateVan = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: VAN_KEYS.update,
    mutationFn: updateVan,
    onSuccess: (response) => {
      handleApiSuccess(response);
      queryClient.invalidateQueries({ queryKey: VAN_KEYS.all });
      // Stock rows and movements show these details
      queryClient.invalidateQueries({ queryKey: VAN_STOCK_KEYS.all });
      queryClient.invalidateQueries({ queryKey: STOCK_MOVEMENT_KEYS.all });
    },
    onError: (error) => {
      handleApiError(error);
    },
  });
};

// FUNCTION
export const useDeleteVan = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: VAN_KEYS.delete,
    mutationFn: deleteVan,
    onSuccess: (response) => {
      handleApiSuccess(response);
      // NOTE: the deleted van's details are removed, not read again, as that would only fail
      queryClient.removeQueries({ queryKey: VAN_KEYS.details });
      queryClient.invalidateQueries({ queryKey: VAN_KEYS.list });
    },
    onError: (error) => {
      handleApiError(error);
    },
  });
};

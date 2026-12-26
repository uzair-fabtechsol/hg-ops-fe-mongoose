// IMPORTS
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import { STOCK_MOVEMENT_KEYS } from "@/hooks/useStockMovementHook";
import { VAN_STOCK_KEYS } from "@/hooks/useVanStockHook";
import type { GetMaterialsQueryParams } from "@/response-types/materialResponseType";
import {
  createMaterial,
  deleteMaterial,
  getMaterial,
  getMaterials,
  updateMaterial,
} from "@/services/materialService";
import { handleApiError } from "@/utils/apiError";
import { handleApiSuccess } from "@/utils/apiSuccess";

// CONSTANTS
// Every material key lives here, so any other code reuses it from this object
export const MATERIAL_KEYS = {
  all: ["materials"],
  create: ["materials", "create"],
  list: ["materials", "list"],
  details: ["materials", "details"],
  update: ["materials", "update"],
  delete: ["materials", "delete"],
} as const;

// NOTE: errors are shown by the query cache in src/lib/queryClient.ts, so a query has no error handling of its own
// FUNCTION
export const useGetMaterials = (query: GetMaterialsQueryParams = {}) =>
  useQuery({
    queryKey: [...MATERIAL_KEYS.list, query],
    queryFn: () => getMaterials(query),
    // The current rows stay on screen while another page or filter loads
    placeholderData: keepPreviousData,
  });

// Waits until there is a material ID
// FUNCTION
export const useGetMaterial = (materialId: string) =>
  useQuery({
    queryKey: [...MATERIAL_KEYS.details, materialId],
    queryFn: () => getMaterial(materialId),
    enabled: Boolean(materialId),
  });

// FUNCTION
export const useCreateMaterial = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: MATERIAL_KEYS.create,
    mutationFn: createMaterial,
    onSuccess: (response) => {
      handleApiSuccess(response);
      queryClient.invalidateQueries({ queryKey: MATERIAL_KEYS.all });
    },
    onError: (error) => {
      handleApiError(error);
    },
  });
};

// FUNCTION
export const useUpdateMaterial = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: MATERIAL_KEYS.update,
    mutationFn: updateMaterial,
    onSuccess: (response) => {
      handleApiSuccess(response);
      queryClient.invalidateQueries({ queryKey: MATERIAL_KEYS.all });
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
export const useDeleteMaterial = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: MATERIAL_KEYS.delete,
    mutationFn: deleteMaterial,
    onSuccess: (response) => {
      handleApiSuccess(response);
      // NOTE: the deleted material's details are removed, not read again, as that would only fail
      queryClient.removeQueries({ queryKey: MATERIAL_KEYS.details });
      queryClient.invalidateQueries({ queryKey: MATERIAL_KEYS.list });
    },
    onError: (error) => {
      handleApiError(error);
    },
  });
};

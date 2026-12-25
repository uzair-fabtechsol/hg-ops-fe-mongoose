// IMPORTS
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import { MATERIAL_KEYS } from "@/hooks/useMaterialHook";
import { SUPPLIER_KEYS } from "@/hooks/useSupplierHook";
import type { GetMaterialCategoriesQueryParams } from "@/response-types/materialCategoryResponseType";
import {
  createMaterialCategory,
  deleteMaterialCategory,
  getMaterialCategories,
  getMaterialCategory,
  updateMaterialCategory,
} from "@/services/materialCategoryService";
import { handleApiError } from "@/utils/apiError";
import { handleApiSuccess } from "@/utils/apiSuccess";

// CONSTANTS
// Every material category key lives here, so any other code reuses it from this object
export const MATERIAL_CATEGORY_KEYS = {
  all: ["materialCategories"],
  create: ["materialCategories", "create"],
  list: ["materialCategories", "list"],
  details: ["materialCategories", "details"],
  update: ["materialCategories", "update"],
  delete: ["materialCategories", "delete"],
} as const;

// NOTE: errors are shown by the query cache in src/lib/queryClient.ts, so a query has no error handling of its own
// FUNCTION
export const useGetMaterialCategories = (
  query: GetMaterialCategoriesQueryParams = {},
) =>
  useQuery({
    queryKey: [...MATERIAL_CATEGORY_KEYS.list, query],
    queryFn: () => getMaterialCategories(query),
    // The current rows stay on screen while another page or filter loads
    placeholderData: keepPreviousData,
  });

// Waits until there is a material category ID
// FUNCTION
export const useGetMaterialCategory = (materialCategoryId: string) =>
  useQuery({
    queryKey: [...MATERIAL_CATEGORY_KEYS.details, materialCategoryId],
    queryFn: () => getMaterialCategory(materialCategoryId),
    enabled: Boolean(materialCategoryId),
  });

// FUNCTION
export const useCreateMaterialCategory = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: MATERIAL_CATEGORY_KEYS.create,
    mutationFn: createMaterialCategory,
    onSuccess: (response) => {
      handleApiSuccess(response);
      queryClient.invalidateQueries({ queryKey: MATERIAL_CATEGORY_KEYS.all });
    },
    onError: (error) => {
      handleApiError(error);
    },
  });
};

// FUNCTION
export const useUpdateMaterialCategory = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: MATERIAL_CATEGORY_KEYS.update,
    mutationFn: updateMaterialCategory,
    onSuccess: (response) => {
      handleApiSuccess(response);
      queryClient.invalidateQueries({ queryKey: MATERIAL_CATEGORY_KEYS.all });
      // A category's title is shown on its materials and suppliers
      queryClient.invalidateQueries({ queryKey: MATERIAL_KEYS.all });
      queryClient.invalidateQueries({ queryKey: SUPPLIER_KEYS.all });
    },
    onError: (error) => {
      handleApiError(error);
    },
  });
};

// FUNCTION
export const useDeleteMaterialCategory = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: MATERIAL_CATEGORY_KEYS.delete,
    mutationFn: deleteMaterialCategory,
    onSuccess: (response) => {
      handleApiSuccess(response);
      queryClient.invalidateQueries({ queryKey: MATERIAL_CATEGORY_KEYS.all });
    },
    onError: (error) => {
      handleApiError(error);
    },
  });
};

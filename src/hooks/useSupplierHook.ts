// IMPORTS
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import type { GetSuppliersQueryParams } from "@/response-types/supplierResponseType";
import {
  createSupplier,
  deleteSupplier,
  getSupplier,
  getSuppliers,
  updateSupplier,
} from "@/services/supplierService";
import { handleApiError } from "@/utils/apiError";
import { handleApiSuccess } from "@/utils/apiSuccess";

// CONSTANTS
// Every supplier key lives here, so any other code reuses it from this object
export const SUPPLIER_KEYS = {
  all: ["suppliers"],
  create: ["suppliers", "create"],
  list: ["suppliers", "list"],
  details: ["suppliers", "details"],
  update: ["suppliers", "update"],
  delete: ["suppliers", "delete"],
} as const;

// NOTE: errors are shown by the query cache in src/lib/queryClient.ts, so a query has no error handling of its own
// FUNCTION
export const useGetSuppliers = (query: GetSuppliersQueryParams = {}) =>
  useQuery({
    queryKey: [...SUPPLIER_KEYS.list, query],
    queryFn: () => getSuppliers(query),
    // The current rows stay on screen while another page or filter loads
    placeholderData: keepPreviousData,
  });

// Waits until there is a supplier ID
// FUNCTION
export const useGetSupplier = (supplierId: string) =>
  useQuery({
    queryKey: [...SUPPLIER_KEYS.details, supplierId],
    queryFn: () => getSupplier(supplierId),
    enabled: Boolean(supplierId),
  });

// FUNCTION
export const useCreateSupplier = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: SUPPLIER_KEYS.create,
    mutationFn: createSupplier,
    onSuccess: (response) => {
      handleApiSuccess(response);
      queryClient.invalidateQueries({ queryKey: SUPPLIER_KEYS.all });
    },
    onError: (error) => {
      handleApiError(error);
    },
  });
};

// FUNCTION
export const useUpdateSupplier = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: SUPPLIER_KEYS.update,
    mutationFn: updateSupplier,
    onSuccess: (response) => {
      handleApiSuccess(response);
      queryClient.invalidateQueries({ queryKey: SUPPLIER_KEYS.all });
    },
    onError: (error) => {
      handleApiError(error);
    },
  });
};

// FUNCTION
export const useDeleteSupplier = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: SUPPLIER_KEYS.delete,
    mutationFn: deleteSupplier,
    onSuccess: (response) => {
      handleApiSuccess(response);
      // NOTE: the deleted supplier's details are removed, not read again, as that would only fail
      queryClient.removeQueries({
        queryKey: SUPPLIER_KEYS.details,
      });
      queryClient.invalidateQueries({ queryKey: SUPPLIER_KEYS.list });
    },
    onError: (error) => {
      handleApiError(error);
    },
  });
};

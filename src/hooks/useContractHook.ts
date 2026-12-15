// IMPORTS
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import type { GetContractsQueryParams } from "@/response-types/contractResponseType";
import {
  createContract,
  deleteContract,
  getContractDetails,
  getContracts,
  updateContract,
} from "@/services/contractService";
import { handleApiError } from "@/utils/apiError";
import { handleApiSuccess } from "@/utils/apiSuccess";

// CONSTANTS
// Every contract key lives here, so any other code reuses it from this object
export const CONTRACT_KEYS = {
  all: ["contracts"],
  create: ["contracts", "create"],
  list: ["contracts", "list"],
  details: ["contracts", "details"],
  update: ["contracts", "update"],
  delete: ["contracts", "delete"],
} as const;

// NOTE: errors are shown by the query cache in src/lib/queryClient.ts, so a query has no error handling of its own
// FUNCTION
export const useGetContracts = (
  query: GetContractsQueryParams = {},
  { enabled = true } = {},
) =>
  useQuery({
    queryKey: [...CONTRACT_KEYS.list, query],
    queryFn: () => getContracts(query),
    // The current rows stay on screen while another page or filter loads
    placeholderData: keepPreviousData,
    enabled,
  });

// Waits until there is a contract ID
// FUNCTION
export const useGetContractDetails = (contractId: string) =>
  useQuery({
    queryKey: [...CONTRACT_KEYS.details, contractId],
    queryFn: () => getContractDetails(contractId),
    enabled: Boolean(contractId),
  });

// FUNCTION
export const useCreateContract = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: CONTRACT_KEYS.create,
    mutationFn: createContract,
    onSuccess: (response) => {
      handleApiSuccess(response);
      queryClient.invalidateQueries({ queryKey: CONTRACT_KEYS.all });
    },
    onError: (error) => {
      handleApiError(error);
    },
  });
};

// FUNCTION
export const useUpdateContract = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: CONTRACT_KEYS.update,
    mutationFn: updateContract,
    onSuccess: (response) => {
      handleApiSuccess(response);
      queryClient.invalidateQueries({ queryKey: CONTRACT_KEYS.all });
    },
    onError: (error) => {
      handleApiError(error);
    },
  });
};

// FUNCTION
export const useDeleteContract = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: CONTRACT_KEYS.delete,
    mutationFn: deleteContract,
    onSuccess: (response) => {
      handleApiSuccess(response);
      queryClient.invalidateQueries({ queryKey: CONTRACT_KEYS.all });
    },
    onError: (error) => {
      handleApiError(error);
    },
  });
};

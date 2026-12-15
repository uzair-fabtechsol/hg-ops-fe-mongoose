// IMPORTS
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import type { GetClientsQueryParams } from "@/response-types/clientResponseType";
import {
  createClient,
  deleteClient,
  getClientDetails,
  getClients,
  updateClient,
  updateClientStatus,
} from "@/services/clientService";
import { handleApiError } from "@/utils/apiError";
import { handleApiSuccess } from "@/utils/apiSuccess";

// CONSTANTS
// Every client key lives here, so any other code reuses it from this object
export const CLIENT_KEYS = {
  all: ["clients"],
  create: ["clients", "create"],
  delete: ["clients", "delete"],
  details: ["clients", "details"],
  list: ["clients", "list"],
  update: ["clients", "update"],
  updateStatus: ["clients", "updateStatus"],
} as const;

// NOTE: errors are shown by the query cache in src/lib/queryClient.ts, so a query has no error handling of its own
// FUNCTION
export const useGetClients = (
  query: GetClientsQueryParams = {},
  { enabled = true } = {},
) =>
  useQuery({
    queryKey: [...CLIENT_KEYS.list, query],
    queryFn: () => getClients(query),
    // The current rows stay on screen while another page or filter loads
    placeholderData: keepPreviousData,
    enabled,
  });

// Waits until there is a client ID
// FUNCTION
export const useGetClientDetails = (clientId: string) =>
  useQuery({
    queryKey: [...CLIENT_KEYS.details, clientId],
    queryFn: () => getClientDetails(clientId),
    enabled: Boolean(clientId),
  });

// FUNCTION
export const useCreateClient = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: CLIENT_KEYS.create,
    mutationFn: createClient,
    onSuccess: (response) => {
      handleApiSuccess(response);
      queryClient.invalidateQueries({ queryKey: CLIENT_KEYS.all });
    },
    onError: (error) => {
      handleApiError(error);
    },
  });
};

// FUNCTION
export const useUpdateClientStatus = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: CLIENT_KEYS.updateStatus,
    mutationFn: updateClientStatus,
    onSuccess: (response) => {
      handleApiSuccess(response);
      // NOTE: returned, so the mutation stays pending until the new list is in. The old status is never clickable again.
      return queryClient.invalidateQueries({ queryKey: CLIENT_KEYS.all });
    },
    onError: (error) => {
      handleApiError(error);
    },
  });
};

// FUNCTION
export const useUpdateClient = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: CLIENT_KEYS.update,
    mutationFn: updateClient,
    onSuccess: (response) => {
      handleApiSuccess(response);
      // NOTE: returned, so the mutation stays pending until the new list is in. The old details are never edited again.
      return queryClient.invalidateQueries({ queryKey: CLIENT_KEYS.all });
    },
    onError: (error) => {
      handleApiError(error);
    },
  });
};

// FUNCTION
export const useDeleteClient = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: CLIENT_KEYS.delete,
    mutationFn: deleteClient,
    onSuccess: (response) => {
      handleApiSuccess(response);
      // NOTE: returned, so the mutation stays pending until the new list is in. The deleted client is never clickable again.
      return queryClient.invalidateQueries({ queryKey: CLIENT_KEYS.all });
    },
    onError: (error) => {
      handleApiError(error);
    },
  });
};

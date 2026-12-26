// IMPORTS
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import { VAN_KEYS } from "@/hooks/useVanHook";
import type { GetGangsQueryParams } from "@/response-types/gangResponseType";
import {
  createGang,
  deleteGang,
  getGangDetails,
  getGangs,
  updateGang,
  updateGangLeaderCover,
  updateGangMemberCover,
} from "@/services/gangService";
import { handleApiError } from "@/utils/apiError";
import { handleApiSuccess } from "@/utils/apiSuccess";

// CONSTANTS
// Every gang key lives here, so any other code reuses it from this object
export const GANG_KEYS = {
  all: ["gangs"],
  create: ["gangs", "create"],
  list: ["gangs", "list"],
  details: ["gangs", "details"],
  update: ["gangs", "update"],
  delete: ["gangs", "delete"],
  updateLeaderCover: ["gangs", "updateLeaderCover"],
  updateMemberCover: ["gangs", "updateMemberCover"],
} as const;

// NOTE: errors are shown by the query cache in src/lib/queryClient.ts, so a query has no error handling of its own
// FUNCTION
export const useGetGangs = (
  query: GetGangsQueryParams = {},
  {
    enabled = true,
    fetchAllPages = false,
  }: { enabled?: boolean; fetchAllPages?: boolean } = {},
) =>
  useQuery({
    queryKey: fetchAllPages
      ? [...GANG_KEYS.list, query, "all-pages"]
      : [...GANG_KEYS.list, query],
    queryFn: async () => {
      const firstPage = await getGangs(
        fetchAllPages ? { ...query, page: 1 } : query,
      );

      if (!fetchAllPages || !firstPage.data.pagination.hasNextPage) {
        return firstPage;
      }

      const remainingPages = await Promise.all(
        Array.from(
          { length: firstPage.data.pagination.totalPages - 1 },
          (_, index) => getGangs({ ...query, page: index + 2 }),
        ),
      );

      return {
        ...firstPage,
        data: {
          ...firstPage.data,
          gangs: [
            ...firstPage.data.gangs,
            ...remainingPages.flatMap(({ data }) => data.gangs),
          ],
        },
      };
    },
    // The current rows stay on screen while another page or filter loads
    placeholderData: keepPreviousData,
    enabled,
  });

// Waits until there is a gang ID, for example until a card is chosen
// FUNCTION
export const useGetGangDetails = (gangId: string) =>
  useQuery({
    queryKey: [...GANG_KEYS.details, gangId],
    queryFn: () => getGangDetails(gangId),
    enabled: Boolean(gangId),
  });

// FUNCTION
export const useCreateGang = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: GANG_KEYS.create,
    mutationFn: createGang,
    onSuccess: (response) => {
      handleApiSuccess(response);
      queryClient.invalidateQueries({ queryKey: GANG_KEYS.all });
    },
    onError: (error) => {
      handleApiError(error);
    },
  });
};

// FUNCTION
export const useUpdateGang = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: GANG_KEYS.update,
    mutationFn: updateGang,
    onSuccess: (response) => {
      handleApiSuccess(response);
      // A gang's code is shown on its van
      queryClient.invalidateQueries({ queryKey: VAN_KEYS.all });
      // NOTE: returned, so the mutation stays pending until the new value is in
      return queryClient.invalidateQueries({ queryKey: GANG_KEYS.all });
    },
    onError: (error) => {
      handleApiError(error);
    },
  });
};

// FUNCTION
export const useUpdateGangLeaderCover = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: GANG_KEYS.updateLeaderCover,
    mutationFn: updateGangLeaderCover,
    onSuccess: (response) => {
      handleApiSuccess(response);
      return queryClient.invalidateQueries({ queryKey: GANG_KEYS.all });
    },
    onError: (error) => {
      handleApiError(error);
    },
  });
};

// FUNCTION
export const useUpdateGangMemberCover = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: GANG_KEYS.updateMemberCover,
    mutationFn: updateGangMemberCover,
    onSuccess: (response) => {
      handleApiSuccess(response);
      return queryClient.invalidateQueries({ queryKey: GANG_KEYS.all });
    },
    onError: (error) => {
      handleApiError(error);
    },
  });
};

// FUNCTION
export const useDeleteGang = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: GANG_KEYS.delete,
    mutationFn: deleteGang,
    onSuccess: (response) => {
      handleApiSuccess(response);
      // NOTE: only the lists, because the deleted gang's details no longer exist
      queryClient.invalidateQueries({ queryKey: GANG_KEYS.list });
    },
    onError: (error) => {
      handleApiError(error);
    },
  });
};

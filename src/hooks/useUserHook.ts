// IMPORTS
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import { toast } from "@/components/ui/toast";
import { GANG_KEYS } from "@/hooks/gangHooks";
import type {
  GetUsersQueryParams,
  UpdateUserHourlyRateResponse,
} from "@/response-types/userResponseType";
import {
  createUser,
  deleteUser,
  getUserDetails,
  getUsers,
  getUsersStatsOverview,
  updateUser,
  updateUserAccountStatus,
  updateUserHourlyRate,
  updateUserInspectorStatus,
} from "@/services/userService";
import { handleApiError } from "@/utils/apiError";
import { handleApiSuccess } from "@/utils/apiSuccess";

// CONSTANTS
// Every user key lives here, so any other code reuses it from this object
export const USER_KEYS = {
  all: ["users"],
  create: ["users", "create"],
  update: ["users", "update"],
  delete: ["users", "delete"],
  list: ["users", "list"],
  details: ["users", "details"],
  statsOverview: ["users", "statsOverview"],
  updateAccountStatus: ["users", "updateAccountStatus"],
  updateHourlyRate: ["users", "updateHourlyRate"],
  updateInspectorStatus: ["users", "updateInspectorStatus"],
} as const;

// NOTE: errors are shown by the query cache in src/lib/queryClient.ts, so a query has no error handling of its own
// FUNCTION
export const useGetUsers = (
  query: GetUsersQueryParams = {},
  { enabled = true } = {},
) =>
  useQuery({
    queryKey: [...USER_KEYS.list, query],
    queryFn: () => getUsers(query),
    // The current rows stay on screen while another page or filter loads
    placeholderData: keepPreviousData,
    enabled,
  });

// FUNCTION
export const useGetUsersStatsOverview = () =>
  useQuery({
    queryKey: USER_KEYS.statsOverview,
    queryFn: getUsersStatsOverview,
  });

// Waits until there is a user ID, for example until a row is chosen
// FUNCTION
export const useGetUserDetails = (userId: string) =>
  useQuery({
    queryKey: [...USER_KEYS.details, userId],
    queryFn: () => getUserDetails(userId),
    enabled: Boolean(userId),
  });

// FUNCTION
export const useCreateUser = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: USER_KEYS.create,
    mutationFn: createUser,
    onSuccess: (response) => {
      handleApiSuccess(response);

      // NOTE: the user is saved even when the email fails, so the administrator has to be told
      if ("emailSent" in response.data && !response.data.emailSent) {
        toast.add({
          type: "warning",
          title: "The sign-in email was not sent",
          description:
            "The user was saved, but their sign-in details did not reach them.",
        });
      }

      // NOTE: not awaited, so a PIN or access code can be shown without waiting for the new list
      queryClient.invalidateQueries({ queryKey: USER_KEYS.all });
    },
    onError: (error) => {
      handleApiError(error);
    },
  });
};

// FUNCTION
export const useUpdateUserAccountStatus = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: USER_KEYS.updateAccountStatus,
    mutationFn: updateUserAccountStatus,
    onSuccess: (response) => {
      handleApiSuccess(response);
      // NOTE: gangs carry their users' details, so those are out of date too
      queryClient.invalidateQueries({ queryKey: GANG_KEYS.all });
      // NOTE: returned, so the mutation stays pending until the new list is in. The old status is never clickable again.
      return queryClient.invalidateQueries({ queryKey: USER_KEYS.all });
    },
    onError: (error) => {
      handleApiError(error);
    },
  });
};

// FUNCTION
export const useUpdateUserHourlyRate = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: USER_KEYS.updateHourlyRate,
    mutationFn: updateUserHourlyRate,
    onSuccess: (
      response: Extract<UpdateUserHourlyRateResponse, { status: "success" }>,
    ) => {
      handleApiSuccess(response);
      queryClient.invalidateQueries({ queryKey: USER_KEYS.all });
    },
    onError: (error) => {
      handleApiError(error);
    },
  });
};

// FUNCTION
export const useUpdateUserInspectorStatus = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: USER_KEYS.updateInspectorStatus,
    mutationFn: updateUserInspectorStatus,
    onSuccess: (response) => {
      handleApiSuccess(response);
      // NOTE: gangs carry their users' details, so those are out of date too
      queryClient.invalidateQueries({ queryKey: GANG_KEYS.all });
      // NOTE: returned, so the mutation stays pending until the new list is in. "Make inspector" is never clickable again.
      return queryClient.invalidateQueries({ queryKey: USER_KEYS.all });
    },
    onError: (error) => {
      handleApiError(error);
    },
  });
};

// FUNCTION
export const useUpdateUser = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: USER_KEYS.update,
    mutationFn: updateUser,
    onSuccess: (response) => {
      handleApiSuccess(response);
      // NOTE: gangs carry their users' details, so those are out of date too
      queryClient.invalidateQueries({ queryKey: GANG_KEYS.all });
      queryClient.invalidateQueries({ queryKey: USER_KEYS.all });
    },
    onError: (error) => {
      handleApiError(error);
    },
  });
};

// FUNCTION
export const useDeleteUser = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: USER_KEYS.delete,
    mutationFn: deleteUser,
    onSuccess: (response) => {
      handleApiSuccess(response);
      // NOTE: only the lists and counts, because the deleted user's details no longer exist
      queryClient.invalidateQueries({ queryKey: USER_KEYS.list });
      queryClient.invalidateQueries({ queryKey: USER_KEYS.statsOverview });
    },
    onError: (error) => {
      handleApiError(error);
    },
  });
};

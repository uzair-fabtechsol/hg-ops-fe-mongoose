// IMPORTS
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  getRoofingGangSetting,
  saveRoofingGangSetting,
  updateRoofingGangSetting,
} from "@/services/roofingGangSettingService";
import { handleApiError } from "@/utils/apiError";
import { handleApiSuccess } from "@/utils/apiSuccess";

// CONSTANTS
// Every roofing gang setting key lives here, so any other code reuses it from this object
export const ROOFING_GANG_SETTING_KEYS = {
  all: ["roofingGangSetting"],
  details: ["roofingGangSetting", "details"],
  save: ["roofingGangSetting", "save"],
  update: ["roofingGangSetting", "update"],
} as const;

// NOTE: errors are shown by the query cache in src/lib/queryClient.ts, so a query has no error handling of its own
// FUNCTION
export const useGetRoofingGangSetting = ({ enabled = true } = {}) =>
  useQuery({
    queryKey: ROOFING_GANG_SETTING_KEYS.details,
    queryFn: getRoofingGangSetting,
    enabled,
  });

// FUNCTION
export const useSaveRoofingGangSetting = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ROOFING_GANG_SETTING_KEYS.save,
    mutationFn: saveRoofingGangSetting,
    onSuccess: (response) => {
      handleApiSuccess(response);
      // NOTE: returned, so the mutation stays pending until the new value is in
      return queryClient.invalidateQueries({
        queryKey: ROOFING_GANG_SETTING_KEYS.all,
      });
    },
    onError: (error) => {
      handleApiError(error);
    },
  });
};

// FUNCTION
export const useUpdateRoofingGangSetting = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ROOFING_GANG_SETTING_KEYS.update,
    mutationFn: updateRoofingGangSetting,
    onSuccess: (response) => {
      handleApiSuccess(response);
      // NOTE: returned, so the mutation stays pending until the new value is in
      return queryClient.invalidateQueries({
        queryKey: ROOFING_GANG_SETTING_KEYS.all,
      });
    },
    onError: (error) => {
      handleApiError(error);
    },
  });
};

// IMPORTS
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  getScaffoldingGangSetting,
  saveScaffoldingGangSetting,
  updateScaffoldingGangSetting,
} from "@/services/scaffoldingGangSettingService";
import { handleApiError } from "@/utils/apiError";
import { handleApiSuccess } from "@/utils/apiSuccess";

// CONSTANTS
// Every scaffolding gang setting key lives here, so any other code reuses it from this object
export const SCAFFOLDING_GANG_SETTING_KEYS = {
  all: ["scaffoldingGangSetting"],
  details: ["scaffoldingGangSetting", "details"],
  save: ["scaffoldingGangSetting", "save"],
  update: ["scaffoldingGangSetting", "update"],
} as const;

// NOTE: errors are shown by the query cache in src/lib/queryClient.ts, so a query has no error handling of its own
// FUNCTION
export const useGetScaffoldingGangSetting = ({ enabled = true } = {}) =>
  useQuery({
    queryKey: SCAFFOLDING_GANG_SETTING_KEYS.details,
    queryFn: getScaffoldingGangSetting,
    enabled,
  });

// FUNCTION
export const useSaveScaffoldingGangSetting = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: SCAFFOLDING_GANG_SETTING_KEYS.save,
    mutationFn: saveScaffoldingGangSetting,
    onSuccess: (response) => {
      handleApiSuccess(response);
      // NOTE: returned, so the mutation stays pending until the new value is in
      return queryClient.invalidateQueries({
        queryKey: SCAFFOLDING_GANG_SETTING_KEYS.all,
      });
    },
    onError: (error) => {
      handleApiError(error);
    },
  });
};

// FUNCTION
export const useUpdateScaffoldingGangSetting = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: SCAFFOLDING_GANG_SETTING_KEYS.update,
    mutationFn: updateScaffoldingGangSetting,
    onSuccess: (response) => {
      handleApiSuccess(response);
      // NOTE: returned, so the mutation stays pending until the new value is in
      return queryClient.invalidateQueries({
        queryKey: SCAFFOLDING_GANG_SETTING_KEYS.all,
      });
    },
    onError: (error) => {
      handleApiError(error);
    },
  });
};

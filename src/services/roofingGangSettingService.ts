// IMPORTS
import { axiosClient } from "@/lib/axios";
import type {
  CreateRoofingGangSettingRequestBody,
  CreateRoofingGangSettingResponse,
  GetRoofingGangSettingResponse,
  UpdateRoofingGangSettingRequestBody,
  UpdateRoofingGangSettingResponse,
} from "@/response-types/roofingGangSettingResponseType";

// TYPES
// Axios throws on an error status, so a request that returns always has the success shape
type Success<Response> = Extract<Response, { status: "success" }>;

// NOTE: GET /roofing-gang-settings. The data is null until the first save.
// FUNCTION
export const getRoofingGangSetting = async () => {
  const response = await axiosClient.get<
    Success<GetRoofingGangSettingResponse>
  >("/roofing-gang-settings");

  return response.data;
};

// NOTE: POST /roofing-gang-settings. Creates the setting, or replaces its value when it exists.
// FUNCTION
export const saveRoofingGangSetting = async (
  body: CreateRoofingGangSettingRequestBody,
) => {
  const response = await axiosClient.post<
    Success<CreateRoofingGangSettingResponse>
  >("/roofing-gang-settings", body);

  return response.data;
};

// NOTE: PATCH /roofing-gang-settings. Changes the saved setting, so it fails before the first save.
// FUNCTION
export const updateRoofingGangSetting = async (
  body: UpdateRoofingGangSettingRequestBody,
) => {
  const response = await axiosClient.patch<
    Success<UpdateRoofingGangSettingResponse>
  >("/roofing-gang-settings", body);

  return response.data;
};

// IMPORTS
import { axiosClient } from "@/lib/axios";
import type {
  CreateScaffoldingGangSettingRequestBody,
  CreateScaffoldingGangSettingResponse,
  GetScaffoldingGangSettingResponse,
  UpdateScaffoldingGangSettingRequestBody,
  UpdateScaffoldingGangSettingResponse,
} from "@/response-types/scaffoldingGangSettingResponseType";

// TYPES
// Axios throws on an error status, so a request that returns always has the success shape
type Success<Response> = Extract<Response, { status: "success" }>;

// NOTE: GET /scaffolding-gang-settings. The data is null until the first save.
// FUNCTION
export const getScaffoldingGangSetting = async () => {
  const response = await axiosClient.get<
    Success<GetScaffoldingGangSettingResponse>
  >("/scaffolding-gang-settings");

  return response.data;
};

// NOTE: POST /scaffolding-gang-settings. Creates the setting, or replaces its value when it exists.
// FUNCTION
export const saveScaffoldingGangSetting = async (
  body: CreateScaffoldingGangSettingRequestBody,
) => {
  const response = await axiosClient.post<
    Success<CreateScaffoldingGangSettingResponse>
  >("/scaffolding-gang-settings", body);

  return response.data;
};

// NOTE: PATCH /scaffolding-gang-settings. Changes the saved setting, so it fails before the first save.
// FUNCTION
export const updateScaffoldingGangSetting = async (
  body: UpdateScaffoldingGangSettingRequestBody,
) => {
  const response = await axiosClient.patch<
    Success<UpdateScaffoldingGangSettingResponse>
  >("/scaffolding-gang-settings", body);

  return response.data;
};

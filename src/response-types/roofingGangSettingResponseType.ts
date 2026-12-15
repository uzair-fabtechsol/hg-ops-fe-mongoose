// Types for the Roofing Gang Setting API (/api/v1/roofing-gang-settings), for
// the frontend only. This file has no imports and describes JSON values only,
// so copy it into the frontend project as it is. No backend code imports it.
// The guide is docs/api-integration-guides/roofingGangSettingApiIntegrationGuide.md.

// ============================================================================
// Shared shapes
// ============================================================================

export type ApiStatus = "success" | "fail" | "error";

export type SuccessApiResponse<TData, TMessage extends string> = {
  status: "success";
  message: TMessage;
  data: TData;
};

// Any endpoint can return this instead of its success shape. status is "fail"
// for a 4xx and "error" for a 5xx. data is null, except in the cases below.
export type ApiErrorResponse = {
  status: "fail" | "error";
  message: string;
  data: ValidationErrorData | RoofingGangSettingThresholdErrorData | null;
};

// data of a 400 "Validation failed". field is the name of the invalid value,
// or "" for an error about the whole body (e.g. an unknown field, or an empty update)
export interface ValidationErrorData {
  errors: { field: string; message: string }[];
}

// data of a 400 "Understaffed threshold cannot be more than max members per
// gang" from an update that sends only one of the two fields: the values the
// setting would have had
export interface RoofingGangSettingThresholdErrorData {
  understaffedThreshold: number;
  maxMembersPerGang: number;
}

// The one roofing gang setting: the size limits of every roofing gang
export interface RoofingGangSetting {
  _id: string;
  // The most people a roofing gang can have, the leader included. At least 1
  maxMembersPerGang: number;
  // A roofing gang with fewer people than this is understaffed. At least 1,
  // never more than maxMembersPerGang
  understaffedThreshold: number;
  // ISO 8601 date-time strings
  createdAt: string;
  updatedAt: string;
}

export interface RoofingGangSettingResponseData {
  roofingGangSetting: RoofingGangSetting;
}

// ============================================================================
// API 1: POST /api/v1/roofing-gang-settings (Save the setting)
// Administrators only. Creates it, or replaces its values when it exists
// ============================================================================

export interface CreateRoofingGangSettingRequestBody {
  // Whole number >= 1, default 1
  maxMembersPerGang?: number;
  // Whole number >= 1, default 1, never more than maxMembersPerGang
  understaffedThreshold?: number;
}

export type CreateRoofingGangSettingResponse =
  | SuccessApiResponse<
      RoofingGangSettingResponseData,
      "Roofing gang setting saved successfully"
    >
  | ApiErrorResponse;

// ============================================================================
// API 2: GET /api/v1/roofing-gang-settings (Read the setting)
// Any signed-in user
// ============================================================================

export type GetRoofingGangSettingResponse =
  | SuccessApiResponse<
      RoofingGangSettingResponseData,
      "Roofing gang setting retrieved successfully"
    >
  // Nothing saved yet
  | SuccessApiResponse<null, "No roofing gang setting has been saved yet">
  | ApiErrorResponse;

// ============================================================================
// API 3: PATCH /api/v1/roofing-gang-settings (Update the setting)
// Administrators only
// ============================================================================

// Send at least one field
export interface UpdateRoofingGangSettingRequestBody {
  // Whole number >= 1
  maxMembersPerGang?: number;
  // Whole number >= 1, never more than maxMembersPerGang
  understaffedThreshold?: number;
}

export type UpdateRoofingGangSettingResponse =
  | SuccessApiResponse<
      RoofingGangSettingResponseData,
      "Roofing gang setting updated successfully"
    >
  | ApiErrorResponse;

// Types for the Scaffolding Gang Setting API (/api/v1/scaffolding-gang-settings), for
// the frontend only. This file has no imports and describes JSON values only,
// so copy it into the frontend project as it is. No backend code imports it.
// The guide is docs/api-integration-guides/scaffoldingGangSettingApiIntegrationGuide.md.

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
  data: ValidationErrorData | ScaffoldingGangSettingThresholdErrorData | null;
};

// data of a 400 "Validation failed". field is the name of the invalid value,
// or "" for an error about the whole body (e.g. an unknown field, or an empty update)
export interface ValidationErrorData {
  errors: { field: string; message: string }[];
}

// data of a 400 "Understaffed threshold cannot be more than max members per
// gang" from an update that sends only one of the two fields: the values the
// setting would have had
export interface ScaffoldingGangSettingThresholdErrorData {
  understaffedThreshold: number;
  maxMembersPerGang: number;
}

// The one scaffolding gang setting: the size limits of every scaffolding gang
export interface ScaffoldingGangSetting {
  _id: string;
  // The most people a scaffolding gang can have, the leader included. At least 1
  maxMembersPerGang: number;
  // A scaffolding gang with fewer people than this is understaffed. At least 1,
  // never more than maxMembersPerGang
  understaffedThreshold: number;
  // ISO 8601 date-time strings
  createdAt: string;
  updatedAt: string;
}

export interface ScaffoldingGangSettingResponseData {
  scaffoldingGangSetting: ScaffoldingGangSetting;
}

// ============================================================================
// API 1: POST /api/v1/scaffolding-gang-settings (Save the setting)
// Administrators only. Creates it, or replaces its values when it exists
// ============================================================================

export interface CreateScaffoldingGangSettingRequestBody {
  // Whole number >= 1, default 1
  maxMembersPerGang?: number;
  // Whole number >= 1, default 1, never more than maxMembersPerGang
  understaffedThreshold?: number;
}

export type CreateScaffoldingGangSettingResponse =
  | SuccessApiResponse<
      ScaffoldingGangSettingResponseData,
      "Scaffolding gang setting saved successfully"
    >
  | ApiErrorResponse;

// ============================================================================
// API 2: GET /api/v1/scaffolding-gang-settings (Read the setting)
// Any signed-in user
// ============================================================================

export type GetScaffoldingGangSettingResponse =
  | SuccessApiResponse<
      ScaffoldingGangSettingResponseData,
      "Scaffolding gang setting retrieved successfully"
    >
  // Nothing saved yet
  | SuccessApiResponse<null, "No scaffolding gang setting has been saved yet">
  | ApiErrorResponse;

// ============================================================================
// API 3: PATCH /api/v1/scaffolding-gang-settings (Update the setting)
// Administrators only
// ============================================================================

// Send at least one field
export interface UpdateScaffoldingGangSettingRequestBody {
  // Whole number >= 1
  maxMembersPerGang?: number;
  // Whole number >= 1, never more than maxMembersPerGang
  understaffedThreshold?: number;
}

export type UpdateScaffoldingGangSettingResponse =
  | SuccessApiResponse<
      ScaffoldingGangSettingResponseData,
      "Scaffolding gang setting updated successfully"
    >
  | ApiErrorResponse;

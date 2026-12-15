// This file is intentionally framework-independent. Copy it directly into a
// frontend project; it has no backend imports and represents JSON values only.

export type ApiErrorResponse = {
  status: "fail" | "error";
  message: string;
  data: unknown;
};

export interface ScaffoldingGangSetting {
  id: string;
  // The most people a scaffolding gang can have, the leader included
  maxMembersPerGang: number;
  // A scaffolding gang with fewer members than this is understaffed
  understaffedThreshold: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateScaffoldingGangSettingRequestBody {
  // Whole number of at least 1, defaults to 1
  maxMembersPerGang?: number;
  // Whole number of at least 1, defaults to 1, never more than maxMembersPerGang
  understaffedThreshold?: number;
}

export interface UpdateScaffoldingGangSettingRequestBody {
  // Whole number of at least 1. At least one of the two fields is required
  maxMembersPerGang?: number;
  // Whole number of at least 1, never more than maxMembersPerGang
  understaffedThreshold?: number;
}

// Data sent with a 400 when the threshold would be more than the max after an update
export interface ScaffoldingGangSettingThresholdAboveMaxErrorData {
  understaffedThreshold: number;
  maxMembersPerGang: number;
}

export interface ScaffoldingGangSettingResponseData {
  scaffoldingGangSetting: ScaffoldingGangSetting;
}

export type CreateScaffoldingGangSettingResponse =
  | {
      status: "success";
      message: "Scaffolding gang setting saved successfully";
      data: ScaffoldingGangSettingResponseData;
    }
  | ApiErrorResponse;

export type GetScaffoldingGangSettingResponse =
  | {
      status: "success";
      message: "Scaffolding gang setting retrieved successfully";
      data: ScaffoldingGangSettingResponseData;
    }
  | {
      // Nothing has been saved yet
      status: "success";
      message: "No scaffolding gang setting has been saved yet";
      data: null;
    }
  | ApiErrorResponse;

export type UpdateScaffoldingGangSettingResponse =
  | {
      status: "success";
      message: "Scaffolding gang setting updated successfully";
      data: ScaffoldingGangSettingResponseData;
    }
  | ApiErrorResponse;

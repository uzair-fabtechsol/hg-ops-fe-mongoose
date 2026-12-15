// This file is intentionally framework-independent. Copy it directly into a
// frontend project; it has no backend imports and represents JSON values only.

export type ApiErrorResponse = {
  status: "fail" | "error";
  message: string;
  data: unknown;
};

export interface RoofingGangSetting {
  id: string;
  // The most people a roofing gang can have, the leader included
  maxMembersPerGang: number;
  // A roofing gang with fewer members than this is understaffed
  understaffedThreshold: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateRoofingGangSettingRequestBody {
  // Whole number of at least 1, defaults to 1
  maxMembersPerGang?: number;
  // Whole number of at least 1, defaults to 1, never more than maxMembersPerGang
  understaffedThreshold?: number;
}

export interface UpdateRoofingGangSettingRequestBody {
  // Whole number of at least 1. At least one of the two fields is required
  maxMembersPerGang?: number;
  // Whole number of at least 1, never more than maxMembersPerGang
  understaffedThreshold?: number;
}

// Data sent with a 400 when the threshold would be more than the max after an update
export interface RoofingGangSettingThresholdAboveMaxErrorData {
  understaffedThreshold: number;
  maxMembersPerGang: number;
}

export interface RoofingGangSettingResponseData {
  roofingGangSetting: RoofingGangSetting;
}

export type CreateRoofingGangSettingResponse =
  | {
      status: "success";
      message: "Roofing gang setting saved successfully";
      data: RoofingGangSettingResponseData;
    }
  | ApiErrorResponse;

export type GetRoofingGangSettingResponse =
  | {
      status: "success";
      message: "Roofing gang setting retrieved successfully";
      data: RoofingGangSettingResponseData;
    }
  | {
      // Nothing has been saved yet
      status: "success";
      message: "No roofing gang setting has been saved yet";
      data: null;
    }
  | ApiErrorResponse;

export type UpdateRoofingGangSettingResponse =
  | {
      status: "success";
      message: "Roofing gang setting updated successfully";
      data: RoofingGangSettingResponseData;
    }
  | ApiErrorResponse;

// Types for the Gang API (/api/v1/gangs), for the frontend only. This file has
// no imports and describes JSON values only, so copy it into the frontend
// project as it is. No backend code imports it. The guide is
// docs/api-integration-guides/gangApiIntegrationGuide.md.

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
  data:
    | ValidationErrorData
    | GangSizeErrorData
    | GangUsersNotFoundErrorData
    | GangUsersErrorData
    | null;
};

// data of a 400 "Validation failed". field is the path of the invalid value
// (e.g. "gangMemberIds.2"), or "" for an error about the whole body or query
export interface ValidationErrorData {
  errors: { field: string; message: string }[];
}

// data of a create that does not fit the gang setting:
// "Gang has more people than max members per gang allows" carries
// maxMembersPerGang; "Gang has fewer people than the understaffed threshold
// requires" carries understaffedThreshold
export interface GangSizeErrorData {
  totalMembers: number;
  maxMembersPerGang?: number;
  understaffedThreshold?: number;
}

// data of a 404 "One or more users were not found": the ids sent that match no user
export interface GangUsersNotFoundErrorData {
  userIds: string[];
}

// data of a 400 naming the users who cannot be in the gang (wrong role, other
// company or inactive)
export interface GangUsersErrorData {
  users: { _id: string; fullName: string; employeeId: string | null }[];
}

// Pagination details returned next to a paginated list
export interface Pagination {
  page: number;
  limit: number;
  totalDocuments: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export type GangType = "roofing" | "scaffolding";

export type GangStatus = "active" | "inactive";

// present: at work. covered: absent, someone else covers. uncovered: absent, nobody covers
export type GangCoverStatus = "present" | "covered" | "uncovered";

export interface GangCompany {
  _id: string;
  type: "roofing" | "scaffolding";
  registeredBusinessName: string;
  companyNumber: string | null;
  vatNumber: string | null;
  email: string;
  phone: string | null;
  fullAddress: string;
  status: "active" | "inactive";
  // ISO 8601 date-time strings
  createdAt: string;
  updatedAt: string;
}

// A person in a gang, or covering in it: no secrets and no pay
export interface GangUser {
  _id: string;
  fullName: string;
  // null for field roles
  email: string | null;
  // 4 digits
  employeeId: string | null;
  // In a gang: roofingOperative (roofing gang) or scaffoldingOperative
  // (scaffolding gang). changedByUserDetails in the change history is usually
  // an administrator
  role: string;
  accountStatus: "active" | "inactive";
  isInspector: boolean;
  companyDetails: GangCompany | null;
}

// The leader, or one member, and who covers them. userId and coverUserId are
// not sent: the ids are userDetails._id and coverUserDetails._id
export interface GangAssignment {
  coverStatus: GangCoverStatus;
  // null when present
  coverReason: string | null;
  // The day the absence starts, at 00:00 UTC; null when present
  coverStartDate: string | null;
  // The day it ends, at 00:00 UTC; null when present, or until further notice
  coverEndDate: string | null;
  // The leader or member. Its _id is the memberId of the member cover API
  userDetails: GangUser | null;
  // The person covering; null unless covered
  coverUserDetails: GangUser | null;
}

export interface Gang {
  _id: string;
  // Unique within the gang type
  gangCode: string;
  type: GangType;
  gangLeader: GangAssignment;
  // The other members, never including the leader
  gangMembers: GangAssignment[];
  // The leader and the members who are present or covered
  totalMembers: number;
  // true when totalMembers is below the understaffed threshold of the gang setting
  isUnderstaffed: boolean;
  status: GangStatus;
  createdAt: string;
  updatedAt: string;
  // companyId is not sent: the id is companyDetails._id
  companyDetails: GangCompany | null;
}

// temporaryCover: absent, someone covers. uncoveredAbsence: absent, nobody
// covers. permanent: a permanent change of the person (not recorded by any API yet)
export type GangMemberChangeHistoryKind =
  "permanent" | "temporaryCover" | "uncoveredAbsence";

// One absence of the gang's leader or a member, and who covered it. gangId,
// fromUserId, toUserId and changedByUserId are not sent: the people's ids are
// in the matching *Details._id
export interface GangMemberChangeHistory {
  _id: string;
  kind: GangMemberChangeHistoryKind;
  // Whether the leader or a member was absent
  position: "lead" | "member";
  // The first day away, at 00:00 UTC
  startDate: string;
  // The last day away, at 00:00 UTC. null: until further notice. Set to the
  // day of the person's next cover change when that comes first
  endDate: string | null;
  reason: string;
  // ISO 8601 date-time strings: when the entry was recorded and last changed
  createdAt: string;
  updatedAt: string;
  // The person absent
  fromUserDetails: GangUser | null;
  // The person covering; null when nobody covers
  toUserDetails: GangUser | null;
  // The user who recorded the change, usually an administrator
  changedByUserDetails: GangUser | null;
}

// One gang, as every endpoint that returns one gang sends it (create, get by
// ID and the three updates). The list sends Gang, without the history
export interface GangWithHistory extends Gang {
  // Every entry, newest first; [] until a cover or absence is saved
  gangMemberChangeHistoryDetails: GangMemberChangeHistory[];
}

// A response holding one gang
export interface GangResponseData {
  gang: GangWithHistory;
}

// ============================================================================
// API 1: POST /api/v1/gangs (Create a gang)
// ============================================================================

export interface CreateGangRequestBody {
  // Not empty; unique within the type
  gangCode: string;
  type: GangType;
  // A company's _id
  companyId: string;
  // A user's _id: an active operative of the gang type, in the company
  gangLeaderId: string;
  // Users' _ids, same rules; no duplicates, not the leader. Default []
  gangMemberIds?: string[];
  // Default "active"
  status?: GangStatus;
}

export type CreateGangResponse =
  | SuccessApiResponse<GangResponseData, "Gang created successfully">
  | ApiErrorResponse;

// ============================================================================
// API 2: GET /api/v1/gangs (List gangs)
// ============================================================================

// Sent as URL query parameters (so as strings); every one is optional
export interface GetGangsQueryParams {
  // Case-insensitive, matches part of gangCode
  search?: string;
  type?: GangType;
  status?: GangStatus;
  // A company's _id
  companyId?: string;
  // Integer >= 1, default 1
  page?: number;
  // Integer 1 to 100, default 10
  limit?: number;
  // Default "createdAt"
  sortBy?: "createdAt" | "gangCode" | "totalMembers";
  // Default "desc" (newest first)
  sortOrder?: "asc" | "desc";
}

export interface GetGangsResponseData {
  gangs: Gang[];
  pagination: Pagination;
}

export type GetGangsResponse =
  | SuccessApiResponse<GetGangsResponseData, "Gangs retrieved successfully">
  | ApiErrorResponse;

// ============================================================================
// API 3: GET /api/v1/gangs/:id (One gang)
// ============================================================================

export type GetGangDetailsResponse =
  | SuccessApiResponse<GangResponseData, "Gang retrieved successfully">
  | ApiErrorResponse;

// ============================================================================
// API 4: PATCH /api/v1/gangs/:id/code-and-status (Change code or status)
// ============================================================================

// Send at least one field
export interface UpdateGangRequestBody {
  gangCode?: string;
  status?: GangStatus;
}

export type UpdateGangResponse =
  | SuccessApiResponse<GangResponseData, "Gang updated successfully">
  | ApiErrorResponse;

// ============================================================================
// API 5: PATCH /api/v1/gangs/:id/leader-cover (Leader's cover)
// API 6: PATCH /api/v1/gangs/:id/member-cover/:memberId (A member's cover)
// ============================================================================

// Exactly one of these three bodies, chosen by coverStatus. Dates are
// YYYY-MM-DD; the start must be before the end; the end cannot be in the past

// Back at work: ends any cover
export interface PresentCoverRequestBody {
  coverStatus: "present";
}

// Absent, and someone from outside the gang covers
export interface CoveredCoverRequestBody {
  coverStatus: "covered";
  // A user's _id: an active operative of the gang type, in the gang's
  // company, and not already a leader, member or cover in this gang
  coverUserId: string;
  coverReason: string;
  coverStartDate: string;
  // Left out: until further notice
  coverEndDate?: string;
}

// Absent, and nobody covers: the person is not counted in totalMembers
export interface UncoveredCoverRequestBody {
  coverStatus: "uncovered";
  coverReason: string;
  coverStartDate: string;
  coverEndDate?: string;
}

export type UpdateGangCoverRequestBody =
  PresentCoverRequestBody | CoveredCoverRequestBody | UncoveredCoverRequestBody;

export type UpdateGangLeaderCoverResponse =
  | SuccessApiResponse<
      GangResponseData,
      "Gang leader cover updated successfully"
    >
  | ApiErrorResponse;

export type UpdateGangMemberCoverResponse =
  | SuccessApiResponse<
      GangResponseData,
      "Gang member cover updated successfully"
    >
  | ApiErrorResponse;

// ============================================================================
// API 7: DELETE /api/v1/gangs/:id (Delete Gang)
// ============================================================================

// data of the 400 "cannot be deleted" error
export interface DeleteGangBlockedErrorData {
  // Jobs assigned to this gang
  jobAssignments: number;
  jobVisits: number;
  gangHistories: number;
}

export type DeleteGangResponse =
  SuccessApiResponse<null, "Gang deleted successfully"> | ApiErrorResponse;

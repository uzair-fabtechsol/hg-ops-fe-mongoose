// This file is intentionally framework-independent. Copy it directly into a
// frontend project; it has no backend imports and represents JSON values only.

export type SuccessApiResponse<TData, TMessage extends string> = {
  status: "success";
  message: TMessage;
  data: TData;
};

// Every endpoint can also return this shape when validation or an
// application error occurs. `data` may contain error details or be null.
export type ApiErrorResponse = {
  status: "fail" | "error";
  message: string;
  data: unknown;
};

export type GangType = "roofing" | "scaffolding";

export type GangStatus = "active" | "inactive";

export type GangAssignmentCoverStatus = "present" | "covered" | "uncovered";

export interface GangCompany {
  id: string;
  registeredBusinessName: string;
  companyNumber: string | null;
  vatNumber: string | null;
  email: string;
  phone: string | null;
  fullAddress: string;
  status: "active" | "inactive";
  createdAt: string;
  updatedAt: string;
}

// A person in a gang, whose id is userDetails.id or coverUserDetails.id
export interface GangUser {
  id: string;
  fullName: string;
  email: string | null;
  employeeId: string | null;
  role: "roofingOperative" | "scaffoldingOperative";
  accountStatus: "active" | "inactive";
  isInspector: boolean;
  companyDetails: GangCompany | null;
}

// The leader or a member of a gang, and who covers them
export interface GangAssignment {
  coverStatus: GangAssignmentCoverStatus;
  // The three cover fields are null while the person is present
  coverReason: string | null;
  coverStartDate: string | null;
  // Null also means until further notice
  coverEndDate: string | null;
  // Null only if the user no longer exists
  userDetails: GangUser | null;
  // The person covering, null when present or uncovered
  coverUserDetails: GangUser | null;
}

export interface Gang {
  id: string;
  gangCode: string;
  type: GangType;
  gangLeader: GangAssignment;
  // The other members, never including the leader
  gangMembers: GangAssignment[];
  // The leader and the members who are present or covered
  totalMembers: number;
  isUnderstaffed: boolean;
  status: GangStatus;
  createdAt: string;
  updatedAt: string;
  // Its id is companyDetails.id (null only if the company was deleted)
  companyDetails: GangCompany | null;
}

// A person named in the change history. changedByUserDetails is usually an
// administrator, so the role is not limited to the operative roles
export interface GangHistoryUser extends Omit<GangUser, "role"> {
  role:
    | "administrator"
    | "director"
    | "roofingPlanner"
    | "scaffOpsController"
    | "accounts"
    | "roofingOperative"
    | "scaffoldingOperative"
    | "wallboard"
    | "opsLeaderPreSurveys";
}

// One cover or absence recorded for the gang
export interface GangMemberChangeHistory {
  id: string;
  kind: "permanent" | "temporaryCover" | "uncoveredAbsence";
  position: "lead" | "member";
  startDate: string;
  // Null means permanent or until further notice
  endDate: string | null;
  reason: string;
  createdAt: string;
  updatedAt: string;
  // The person replaced or absent, null when filling an empty position
  fromUserDetails: GangHistoryUser | null;
  // The person covering, null when nobody covers
  toUserDetails: GangHistoryUser | null;
  // The user who made the change
  changedByUserDetails: GangHistoryUser;
}

// Every endpoint that returns one gang. The list does not carry the history
export interface GangWithHistory extends Gang {
  // Newest first
  gangMemberChangeHistoryDetails: GangMemberChangeHistory[];
}

// ============================================================================
// API 1: POST /api/v1/gangs (Create Gang)
// ============================================================================

export interface CreateGangRequestBody {
  // Unique among gangs of the same type
  gangCode: string;
  type: GangType;
  companyId: string;
  gangLeaderId: string;
  // The other members, defaults to []. With the leader they must fit the limits
  // of the gang setting of this type
  gangMemberIds?: string[];
  // Defaults to "active"
  status?: GangStatus;
}

export interface CreateGangResponseData {
  gang: GangWithHistory;
}

// `data` of the 400 "Gang has more people than max members per gang allows" error
export interface GangAboveMaxErrorData {
  totalMembers: number;
  maxMembersPerGang: number;
}

// `data` of the 400 "Gang has fewer people than the understaffed threshold
// requires" error
export interface GangBelowThresholdErrorData {
  totalMembers: number;
  understaffedThreshold: number;
}

// `data` of the 404 "One or more users were not found" error
export interface GangUsersNotFoundErrorData {
  userIds: string[];
}

// `data` of the 400 user errors: wrong role, other company or inactive account.
// The message also names these users
export interface GangUsersErrorData {
  users: {
    id: string;
    fullName: string;
    // Null for users who do not sign in with an employee ID
    employeeId: string | null;
  }[];
}

export type CreateGangResponse =
  | SuccessApiResponse<CreateGangResponseData, "Gang created successfully">
  | ApiErrorResponse;

// ============================================================================
// API 2: GET /api/v1/gangs (Get All Gangs with Pagination, Search & Filters)
// ============================================================================

export interface Pagination {
  page: number;
  limit: number;
  totalDocuments: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export type GetGangsSortBy = "createdAt" | "gangCode" | "totalMembers";

export interface GetGangsQuery {
  search?: string;
  type?: GangType;
  status?: GangStatus;
  companyId?: string;
  page?: number;
  limit?: number;
  sortBy?: GetGangsSortBy;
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
// API 3: GET /api/v1/gangs/:id (Get Gang Details)
// ============================================================================

export interface GetGangDetailsResponseData {
  gang: GangWithHistory;
}

export type GetGangDetailsResponse =
  | SuccessApiResponse<
      GetGangDetailsResponseData,
      "Gang retrieved successfully"
    >
  | ApiErrorResponse;

// ============================================================================
// API 4: PATCH /api/v1/gangs/:id/code-and-status (Update Gang Code and Status)
// ============================================================================

// At least one field is required
export interface UpdateGangRequestBody {
  // Unique among gangs of the same type
  gangCode?: string;
  status?: GangStatus;
}

export interface UpdateGangResponseData {
  gang: GangWithHistory;
}

export type UpdateGangResponse =
  | SuccessApiResponse<UpdateGangResponseData, "Gang updated successfully">
  | ApiErrorResponse;

// ============================================================================
// API 5: PATCH /api/v1/gangs/:id/leader-cover (Update Gang Leader Cover)
// ============================================================================

export interface GangAbsence {
  coverReason: string;
  // YYYY-MM-DD. When coverEndDate is also sent, must be before it
  coverStartDate: string;
  // YYYY-MM-DD, today or later. Not sent means until further notice
  coverEndDate?: string;
}

export type UpdateGangLeaderCoverRequestBody =
  // The leader is back: any cover is removed
  | { coverStatus: "present" }
  // coverUserId is the person covering, from outside the gang
  | (GangAbsence & { coverStatus: "covered"; coverUserId: string })
  // The leader is absent and nobody covers
  | (GangAbsence & { coverStatus: "uncovered" });

export interface UpdateGangLeaderCoverResponseData {
  gang: GangWithHistory;
}

export type UpdateGangLeaderCoverResponse =
  | SuccessApiResponse<
      UpdateGangLeaderCoverResponseData,
      "Gang leader cover updated successfully"
    >
  | ApiErrorResponse;

// ============================================================================
// API 6: PATCH /api/v1/gangs/:id/member-cover/:memberId (Update Gang Member Cover)
// ============================================================================

// :memberId is userDetails.id of the member to update
export type UpdateGangMemberCoverRequestBody =
  // The member is back: any cover is removed
  | { coverStatus: "present" }
  // coverUserId is the person covering, from outside the gang
  | (GangAbsence & { coverStatus: "covered"; coverUserId: string })
  // The member is absent and nobody covers
  | (GangAbsence & { coverStatus: "uncovered" });

export interface UpdateGangMemberCoverResponseData {
  gang: GangWithHistory;
}

export type UpdateGangMemberCoverResponse =
  | SuccessApiResponse<
      UpdateGangMemberCoverResponseData,
      "Gang member cover updated successfully"
    >
  | ApiErrorResponse;

// ============================================================================
// API 7: DELETE /api/v1/gangs/:id (Delete Gang)
// ============================================================================

// `data` of the 400 "cannot be deleted" error
export interface DeleteGangBlockedErrorData {
  jobVisits: number;
  gangHistories: number;
  jobAssignments: number;
}

export type DeleteGangResponse =
  SuccessApiResponse<null, "Gang deleted successfully"> | ApiErrorResponse;

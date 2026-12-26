import type { ReactNode } from "react";

import type {
  CreateGangRequestBody,
  Gang,
  GangAssignment,
  GangCoverStatus,
  GangMemberChangeHistory,
  GangStatus,
  GangType,
  UpdateGangCoverRequestBody,
} from "@/response-types/gangResponseType";
import type { AllFilter } from "@/types/admin";
import type { FormCardOption, StatusBadgeItem } from "@/types/ui";

// NOTE: the gang screens are shared by the administrator and the roofing planner

export type GangTypeOption = { value: GangType; label: string };

export type GangStatusFilter = GangStatus | AllFilter;

export type GangsTabProps = {
  // Where a gang's details page is, without the gang ID, e.g. "/admin/gangs"
  gangDetailsBasePath: string;
  // The gang types the user can see. All types when left out
  typeOptions?: GangTypeOption[];
};

export type GangCardProps = {
  gang: Gang;
  gangDetailsBasePath: string;
};

// What the multi step form that creates a gang holds
export type GangCreationValues = {
  gangCode: string;
  type: CreateGangRequestBody["type"];
  companyId: string;
  status: NonNullable<CreateGangRequestBody["status"]>;
  gangLeaderId: string;
  // The other members, never including the leader
  gangMemberIds: string[];
};

export type GangUpdateValues = Pick<GangCreationValues, "gangCode" | "status">;

export type GangUpdateDialogProps = {
  gang: Gang;
  open: boolean;
  onClose: () => void;
};

// What the roster shows of one person, so a visit's copy of a gang fits too
export type RosterAssignment = Pick<
  GangAssignment,
  "coverStatus" | "coverReason" | "coverStartDate" | "coverEndDate"
> & {
  userDetails: RosterUser | null;
  coverUserDetails: Pick<RosterUser, "fullName"> | null;
};

export type RosterUser = {
  _id: string;
  fullName: string;
  employeeId: string | null;
};

export type GangRosterProps<
  Assignment extends RosterAssignment = GangAssignment,
> = {
  leader: Assignment;
  // The other members, never including the leader
  members: Assignment[];
  // Also shows why and for how long someone is away
  showsCoverDetails?: boolean;
  // Shown at the end of the leader's row, for example a button
  leaderAction?: ReactNode;
  // Shown at the end of each member's row
  memberAction?: (member: Assignment) => ReactNode;
};

// What the leader cover form holds
export type LeaderCoverValues = {
  coverStatus: GangCoverStatus;
  coverReason: string;
  // Dates as YYYY-MM-DD, empty when not chosen
  coverStartDate: string;
  coverEndDate: string;
  // The operative covering the leader, empty when not covered
  coverUserId: string;
};

// What the leader cover form gives on submit
export type LeaderCoverOutput = UpdateGangCoverRequestBody;

export type LeaderCoverDialogProps = {
  gang: Gang;
  open: boolean;
  onClose: () => void;
};

export type MemberCoverDialogProps = {
  gang: Gang;
  // The specific member whose cover is being updated
  member: GangAssignment;
  open: boolean;
  onClose: () => void;
};

export type GangPreviewProps = {
  gangCode: string;
  typeLabel: string;
  companyName: string;
  status: StatusBadgeItem;
  leader?: FormCardOption;
  // The other members, never including the leader
  operatives: FormCardOption[];
  // For example "3 of 5"
  peopleCount: string;
};

// The body of the request that saves a gang setting
export type SaveGangSettingBody = {
  maxMembersPerGang: number;
  // A gang with fewer members than this is understaffed
  understaffedThreshold: number;
};

// A saved gang setting, the same for roofing and scaffolding
export type GangSettingView = SaveGangSettingBody & {
  updatedAt: string;
};

export type GangLimitsCardProps = {
  title: string;
  // Empty while nothing has been saved
  setting?: SaveGangSettingBody;
  isLoading: boolean;
  hasFailed: boolean;
  // Marks the limits of the chosen gang type
  isSelected?: boolean;
};

// How many people are chosen, and how that stands against the limits
export type GangPeopleSummary = {
  title: string;
  description: string;
};

// Why the gang cannot go further, shown as an alert
export type GangCreationProblem = {
  title: string;
  description?: string;
};

export type GangCreationDialogProps = {
  open: boolean;
  onClose: () => void;
  // The gang types the user can create. All types when left out
  typeOptions?: GangTypeOption[];
};

export type GangChangeHistoryProps = {
  history: GangMemberChangeHistory[];
};

export type GangDetailsProps = {
  // Job visits are readable by roofing planners only
  showVisits?: boolean;
};

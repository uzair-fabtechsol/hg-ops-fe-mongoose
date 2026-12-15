import type {
  CreateGangRequestBody,
  Gang,
  GangAbsence,
  GangAssignment,
  GangAssignmentCoverStatus,
  GangMemberChangeHistory,
  GangStatus,
} from "@/response-types/gangResponseType";
import type {
  UserAccountStatus,
  UserRole,
  UserWithCompany,
} from "@/response-types/userResponseType";
import type {
  Client,
  ClientSourceType,
  ClientStatus,
  ClientType as ApiClientType,
} from "@/response-types/clientResponseType";
import type {
  Company,
  CompanyStatus,
  CompanyType,
} from "@/response-types/companyResponseTypes";
import type {
  Contract,
  ContractStatus,
} from "@/response-types/contractResponseType";
import type { PriorityRule } from "@/response-types/priorityRuleResponseType";
import type { RoofingMethodStatement } from "@/response-types/roofingMethodStatementResponseType";
import type { RoofingRiskAssessment } from "@/response-types/roofingRiskAssessmentResponseType";
import type {
  ScaffoldingRiskAssessment,
  ScaffoldingActivityType,
} from "@/response-types/scaffoldingRiskAssessmentResponseType";
import type {
  ScaffoldingMethodStatement,
  ScaffoldingMethodStatementActivityType,
} from "@/response-types/scaffoldingMethodStatementResponseType";
import type {
  SorLineStatus,
  SorLineUnit,
  SorLineWithCompany,
} from "@/response-types/sorLineResponseType";
import type { VariationRule } from "@/response-types/variationRuleResponseType";
import type { FormCardOption, StatusBadgeItem } from "@/types/ui";
import type { ReactNode } from "react";

export type UserCompany =
  "Both" | "Houston Group Roofing" | "HG Scaffolding Ltd";

// What the add user form holds
export type UserValues = {
  fullName: string;
  email: string;
  accountStatus: UserAccountStatus;
  companyId: string;
  role: UserRole;
  hourlyRate: string;
  // Date as YYYY-MM-DD, empty for today
  hourlyRateEffectiveDate: string;
  hourlyRateReason: string;
};

export type UserRow = {
  name: string;
  email: string;
  role: UserRole;
  company: UserCompany;
  isActive: boolean;
  lastSignIn: string;
};

export type OperativeRow = {
  name: string;
  gang: string;
  company: "Roofing" | "Scaffolding";
  // null while no hourly rate has been set
  rate: number | null;
  effectiveFrom: string;
  // Text of a scheduled change, null when none is planned
  nextChange: string | null;
};

export type GangStatusFilter = GangStatus | AllFilter;

export type GangValues = {
  code: string;
  company: string;
  leader: string;
  pair: string;
};

export type GangRow = {
  code: string;
  leader: string;
  pair: string;
  company: UserCompany;
  status: "Active" | "Empty";
};

export type GangCardProps = {
  gang: Gang;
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

export type GangRosterProps = {
  leader: GangAssignment;
  // The other members, never including the leader
  members: GangAssignment[];
  // Also shows why and for how long someone is away
  showsCoverDetails?: boolean;
  // Shown at the end of the leader's row, for example a button
  leaderAction?: ReactNode;
  // Shown at the end of each member's row
  memberAction?: (member: GangAssignment) => ReactNode;
};

// What the leader cover form holds
export type LeaderCoverValues = {
  coverStatus: GangAssignmentCoverStatus;
  coverReason: string;
  // Dates as YYYY-MM-DD, empty when not chosen
  coverStartDate: string;
  coverEndDate: string;
  // The operative covering the leader, empty when not covered
  coverUserId: string;
};

// What the leader cover form gives on submit
export type LeaderCoverOutput =
  | { coverStatus: "present" }
  | (GangAbsence & { coverStatus: "covered"; coverUserId: string })
  | (GangAbsence & { coverStatus: "uncovered" });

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
};

export type GangDialogProps = {
  open: boolean;
  existingGangs: GangRow[];
  onClose: () => void;
  onSubmit: (values: GangValues) => void;
};

export type HourlyRateValues = {
  // In pounds, as typed
  hourlyRate: string;
  // Date as YYYY-MM-DD, empty for today
  effectiveDate: string;
  reason: string;
};

export type SorEntryValues = {
  code: string;
  description: string;
  unit: string;
  rate: string;
  section: string;
  effectiveFrom: string;
};

export type SorImportValues = {
  rateSet: string;
  file: FileList;
  duplicates: string;
};

export type ClientTypeFilter = ApiClientType | AllFilter;

export type ClientStatusFilter = ClientStatus | AllFilter;

// What the add client form holds
export type ClientValues = {
  fullName: string;
  clientType: ApiClientType;
  // Asked only for a business client
  registeredBusinessName: string;
  companyNumber: string;
  vatNumber: string;
  email: string;
  phone: string;
  fullAddress: string;
  sourceType: ClientSourceType;
  // Asked only for a client from a platform
  sourcePlatformName: string;
  sourcePlatformReference: string;
  sourceDescription: string;
  status: ClientStatus;
  notes: string;
  companyIds: string[];
};

export type ClientActionsMenuProps = {
  client: Client;
};

export type ClientFormDialogProps = {
  open: boolean;
  onClose: () => void;
  // The client to edit. Without it, the form creates one.
  client?: Client;
};

export type ContractValues = {
  reference: string;
  description: string;
  companyId: string;
  clientId: string;
  // Date as YYYY-MM-DD
  startDate: string;
  endDate: string;
  status: ContractStatus;
  sorLineIds: string[];
};

export type ContractStatusFilter = ContractStatus | AllFilter;

export type ContractDialogProps = {
  open: boolean;
  onClose: () => void;
  // The contract to edit. Empty to add a new one.
  contract?: Contract;
};

export type ContractActionsMenuProps = {
  contract: Contract;
};

export type SorEntry = {
  code: string;
  description: string;
  unit: string;
  // null when the rate set has no rate for the item
  rate: number | null;
  section: string;
};

export type SorException = {
  row: string;
  // Empty when the row has no code
  code: string;
  problem: string;
  detail: string;
  // Duplicate codes can be kept or replaced, other problems need the row fixed
  isDuplicate: boolean;
};

export type SorRateSet = {
  name: string;
  contract: string;
  entries: number;
  imported: string;
  importedBy: string;
};

// TYPES
export type CompanyValues = {
  type: CompanyType;
  registeredBusinessName: string;
  companyNumber: string;
  vatNumber: string;
  email: string;
  phone: string;
  fullAddress: string;
  status: CompanyStatus;
};

export type CompanyFormDialogProps = {
  open: boolean;
  onClose: () => void;
  onSaved: () => void;
  company: Company | null;
  companies: Company[];
};

export type CompanyRow = {
  name: string;
  shortName: string;
  exportsTo: string;
  users: number;
  gangs: string;
  vatNumber: string;
  kind: "roofing" | "scaffolding";
};

export type RamsCheckType = "roofing" | "scaffolding";

export type RamsTemplateView =
  | "roofing-risk-assessments"
  | "roofing-method-statements"
  | "scaffolding-risk-assessments"
  | "scaffolding-method-statements";

export type RamsQuestionValues = {
  text: string;
  helpText: string;
  // "critical" stops the job on a No answer, "standard" lets work continue
  severity: string;
  photo: string;
};

export type RamsQuestion = {
  id: string;
  text: string;
  // Empty when the question has no help text
  helpText: string;
  // A No answer stops the job and alerts the planners
  isCritical: boolean;
  // Empty when no photo is asked
  photo: string;
};

export type NotificationIcon = "receipt" | "check" | "shield";

export type NotificationSetting = {
  title: string;
  description: string;
  recipients: string;
  timing: string;
  icon: NotificationIcon;
};

export type SenderValues = {
  senderName: string;
  replyTo: string;
};

export type WallboardPanel = {
  title: string;
  isShown: boolean;
};

export type WallboardValues = {
  refresh: string;
  company: string;
  theme: string;
  rotate: string;
};

export type RetentionValues = {
  jobRecords: string;
  inspections: string;
  photos: string;
  auditLog: string;
  disabledUsers: string;
  gpsData: string;
};

export type ExportValues = {
  company: string;
  format: string;
};

export type DeletionRequest = {
  id: string;
  subject: string;
  type: string;
  received: string;
  due: string;
  status: "Pending" | "Completed";
  // Shown next to a completed request, for example "20 Sep"
  completedOn?: string;
};

export type AuditEntry = {
  // Date as YYYY-MM-DD, so it can be compared with the date filters
  date: string;
  time: string;
  actor: string;
  area: string;
  action: string;
  record: string;
  change: string;
};

export type UsersTableProps = {
  // Lists only users with these roles, and offers only these in the role filter. Without it, every role.
  allowedRoles?: UserRole[];
  // What the actions column shows for each user. Without it, the account status menu.
  renderActions?: (user: UserWithCompany) => ReactNode;
  // The keys of the columns to leave out, for example "email" when the listed roles have none
  hiddenColumns?: string[];
  // Shows details of one user beside the table: the chosen one, or the first listed while the chosen one is not listed
  renderSelectedUser?: (user: UserWithCompany) => ReactNode;
  selectedUserId?: string;
  // Lists only the users who are inspectors
  onlyInspectors?: boolean;
  // The heading of the table card. Without it, "All users".
  title?: string;
};

export type InspectorActionsMenuProps = {
  user: UserWithCompany;
};

export type AllFilter = "all";

export type UserStatusFilter = UserAccountStatus | AllFilter;

export type UserRoleFilter = UserRole | AllFilter;

export type UserDialogProps = {
  open: boolean;
  onClose: () => void;
};

// What the edit user form holds. A field the role does not have stays empty.
export type UserEditValues = {
  fullName: string;
  email: string;
  companyId: string;
};

export type UserEditDialogProps = {
  user: UserWithCompany;
  open: boolean;
  onClose: () => void;
};

export type UserActionsMenuProps = {
  user: UserWithCompany;
};

export type OperativeActionsMenuProps = {
  user: UserWithCompany;
  onShowHistory: () => void;
};

export type UpdateHourlyRateDialogProps = {
  user: UserWithCompany;
  open: boolean;
  onClose: () => void;
};

export type RateHistoryCardProps = {
  user: UserWithCompany;
};

export type GangSettingValues = {
  // As typed
  maxMembersPerGang: string;
  // As typed
  understaffedThreshold: string;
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

export type GangSettingDialogProps = {
  open: boolean;
  title: string;
  // Empty while nothing has been saved
  setting?: GangSettingView;
  isSaving: boolean;
  onSave: (body: SaveGangSettingBody) => void;
  onClose: () => void;
};

export type GangChangeHistoryProps = {
  history: GangMemberChangeHistory[];
};

export type GangSettingCardProps = {
  title: string;
  // Empty while nothing has been saved
  setting?: GangSettingView;
  isLoading: boolean;
  isSaving: boolean;
  // Calls onSaved after the setting is saved
  onSave: (body: SaveGangSettingBody, onSaved: () => void) => void;
};

// What the variation rule status filter holds
export type VariationRuleStatusFilter = VariationRule["status"] | AllFilter;

// What the add and edit variation rule form holds
export type VariationRuleValues = {
  title: string;
  description: string;
  status: VariationRule["status"];
};

export type VariationRuleUpsertDialogProps = {
  open: boolean;
  onClose: () => void;
  onSaved: () => void;
  // The rule to update, or null to create one
  variationRule: VariationRule | null;
};

export type VariationRuleCardProps = {
  variationRule: VariationRule;
  onUpdate: (variationRule: VariationRule) => void;
  // Runs after the rule was made active or inactive
  onStatusChanged: () => void;
};

// What the roofing risk assessment status filter holds
export type RoofingRiskAssessmentStatusFilter =
  RoofingRiskAssessment["status"] | AllFilter;

// What the add and edit roofing risk assessment form holds
export type RoofingRiskAssessmentValues = {
  hazardTitle: string;
  questionText: string;
  // An empty string means no help text
  helpText: string;
  isCritical: boolean;
  isPhotoRequired: boolean;
  status: RoofingRiskAssessment["status"];
};

export type RoofingRiskAssessmentUpsertDialogProps = {
  open: boolean;
  onClose: () => void;
  onSaved: () => void;
  // The risk assessment to update, or null to create one
  roofingRiskAssessment: RoofingRiskAssessment | null;
};

export type RoofingRiskAssessmentCardProps = {
  roofingRiskAssessment: RoofingRiskAssessment;
  onUpdate: (roofingRiskAssessment: RoofingRiskAssessment) => void;
  // Runs after the risk assessment was made inactive or active, or deleted
  onListChanged: () => void;
};

// What the roofing method statement status filter holds
export type RoofingMethodStatementStatusFilter =
  RoofingMethodStatement["status"] | AllFilter;

// What the add and edit roofing method statement form holds. The step order is typed text.
export type RoofingMethodStatementValues = {
  stepOrder: string;
  title: string;
  // An empty string means no description
  description: string;
  status: RoofingMethodStatement["status"];
};

// What the form sends once it is valid
export type RoofingMethodStatementFormBody = Omit<
  RoofingMethodStatementValues,
  "stepOrder"
> & {
  stepOrder: number;
};

export type RoofingMethodStatementUpsertDialogProps = {
  open: boolean;
  onClose: () => void;
  onSaved: () => void;
  // The step to update, or null to create one
  roofingMethodStatement: RoofingMethodStatement | null;
};

export type RoofingMethodStatementCardProps = {
  roofingMethodStatement: RoofingMethodStatement;
  onUpdate: (roofingMethodStatement: RoofingMethodStatement) => void;
  // Runs after the step was made active or inactive, or deleted
  onListChanged: () => void;
};

// What the scaffolding method statement status filter holds
export type ScaffoldingMethodStatementStatusFilter =
  ScaffoldingMethodStatement["status"] | AllFilter;

// What the scaffolding method statement activity filter holds
export type ScaffoldingMethodStatementActivityFilter =
  ScaffoldingMethodStatementActivityType | AllFilter;

// What the add and edit scaffolding method statement form holds. The step order is typed text.
export type ScaffoldingMethodStatementValues = {
  activityType: ScaffoldingMethodStatementActivityType;
  stepOrder: string;
  title: string;
  // An empty string means no description
  description: string;
  status: ScaffoldingMethodStatement["status"];
};

// What the form sends once it is valid
export type ScaffoldingMethodStatementFormBody = Omit<
  ScaffoldingMethodStatementValues,
  "stepOrder"
> & {
  stepOrder: number;
};

export type ScaffoldingMethodStatementUpsertDialogProps = {
  open: boolean;
  onClose: () => void;
  onSaved: () => void;
  // The step to update, or null to create one
  scaffoldingMethodStatement: ScaffoldingMethodStatement | null;
};

export type ScaffoldingMethodStatementCardProps = {
  scaffoldingMethodStatement: ScaffoldingMethodStatement;
  onUpdate: (scaffoldingMethodStatement: ScaffoldingMethodStatement) => void;
  // Runs after the step was made active or inactive, or deleted
  onListChanged: () => void;
};

// What the scaffolding risk assessment activity filter holds
export type ScaffoldingRiskAssessmentActivityFilter =
  ScaffoldingActivityType | AllFilter;

// What the scaffolding risk assessment status filter holds
export type ScaffoldingRiskAssessmentStatusFilter =
  ScaffoldingRiskAssessment["status"] | AllFilter;

// What the add and edit scaffolding risk assessment form holds
export type ScaffoldingRiskAssessmentValues = {
  activityTypes: ScaffoldingActivityType[];
  hazardTitle: string;
  questionText: string;
  // An empty string means no help text
  helpText: string;
  isCritical: boolean;
  isPhotoRequired: boolean;
  status: ScaffoldingRiskAssessment["status"];
};

export type ScaffoldingRiskAssessmentUpsertDialogProps = {
  open: boolean;
  onClose: () => void;
  onSaved: () => void;
  // The risk assessment to update, or null to create one
  scaffoldingRiskAssessment: ScaffoldingRiskAssessment | null;
};

export type ScaffoldingRiskAssessmentCardProps = {
  scaffoldingRiskAssessment: ScaffoldingRiskAssessment;
  onUpdate: (scaffoldingRiskAssessment: ScaffoldingRiskAssessment) => void;
  // Runs after the risk assessment was made inactive or active, or deleted
  onListChanged: () => void;
};

// What the add priority rule form holds. The target days are typed text.
export type PriorityRuleValues = {
  title: string;
  description: string;
  targetDays: string;
};

// What the form sends once it is valid
export type PriorityRuleFormBody = Omit<PriorityRuleValues, "targetDays"> & {
  targetDays: number;
};

export type PriorityRuleUpsertDialogProps = {
  open: boolean;
  onClose: () => void;
  onSaved: () => void;
  // The rule to edit. Empty to add a new one.
  priorityRule?: PriorityRule;
};

export type PriorityRuleCardProps = {
  priorityRule: PriorityRule;
};

export type SorLineValues = {
  code: string;
  description: string;
  unit: SorLineUnit;
  // In pounds, as typed
  rate: string;
  status: SorLineStatus;
  companyId: string;
};

export type SorLineUnitFilter = SorLineUnit | AllFilter;

export type SorLineStatusFilter = SorLineStatus | AllFilter;

export type SorLineDialogProps = {
  open: boolean;
  onClose: () => void;
  // The SOR line to edit. Without it, the form creates one.
  sorLine?: SorLineWithCompany;
};

export type SorLineActionsMenuProps = {
  sorLine: SorLineWithCompany;
};

import type { StockMovementType } from "@/response-types/stockMovementResponseType";
import type { Van, VanStatus } from "@/response-types/vanResponseType";
import type { VanStock } from "@/response-types/vanStockResponseType";
import type {
  Material,
  MaterialStatus,
  MaterialUnit,
} from "@/response-types/materialResponseType";
import type {
  Supplier,
  SupplierStatus,
} from "@/response-types/supplierResponseType";
import type {
  MaterialCategory,
  MaterialCategoryStatus,
} from "@/response-types/materialCategoryResponseType";
import type {
  User,
  UserAccountStatus,
  UserRole,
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
} from "@/response-types/companyResponseType";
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
  ScaffoldingActivityType as ScaffoldingMethodStatementActivityType,
} from "@/response-types/scaffoldingMethodStatementResponseType";
import type {
  SorLineStatus,
  SorLineUnit,
  SorLine,
} from "@/response-types/sorLineResponseType";
import type { VariationRule } from "@/response-types/variationRuleResponseType";
import type { GangSettingView, SaveGangSettingBody } from "@/types/gang";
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
  title: string;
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
  renderActions?: (user: User) => ReactNode;
  // The keys of the columns to leave out, for example "email" when the listed roles have none
  hiddenColumns?: string[];
  // Shows details of one user beside the table: the chosen one, or the first listed while the chosen one is not listed
  renderSelectedUser?: (user: User) => ReactNode;
  selectedUserId?: string;
  // Lists only the users who are inspectors
  onlyInspectors?: boolean;
  // The heading of the table card. Without it, "All users".
  title?: string;
};

export type InspectorActionsMenuProps = {
  user: User;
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
  user: User;
  open: boolean;
  onClose: () => void;
};

export type UserActionsMenuProps = {
  user: User;
};

export type OperativeActionsMenuProps = {
  user: User;
  onShowHistory: () => void;
};

export type UpdateHourlyRateDialogProps = {
  user: User;
  open: boolean;
  onClose: () => void;
};

export type RateHistoryCardProps = {
  user: User;
};

export type GangSettingValues = {
  // As typed
  maxMembersPerGang: string;
  // As typed
  understaffedThreshold: string;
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
  sorLine?: SorLine;
};

export type SorLineActionsMenuProps = {
  sorLine: SorLine;
};

// DIVIDER Material categories

export type MaterialCategoryValues = {
  title: string;
  // Empty when the category has no description
  description: string;
  status: MaterialCategoryStatus;
};

export type MaterialCategoryStatusFilter = MaterialCategoryStatus | AllFilter;

export type MaterialCategoryDialogProps = {
  onClose: () => void;
  // The category to edit. Without it, the form creates one.
  materialCategory?: MaterialCategory;
};

export type MaterialCategoryActionsMenuProps = {
  materialCategory: MaterialCategory;
};

// DIVIDER Suppliers

// The optional fields are empty when unknown
export type SupplierValues = {
  name: string;
  categoryIds: string[];
  contactName: string;
  phone: string;
  email: string;
  fullAddress: string;
  vatNumber: string;
  // As typed
  paymentTermDays: string;
  description: string;
  status: SupplierStatus;
};

export type SupplierStatusFilter = SupplierStatus | AllFilter;

export type SupplierDialogProps = {
  onClose: () => void;
  // The supplier to edit. Without it, the form creates one.
  supplier?: Supplier;
};

export type SupplierDetailsDialogProps = {
  supplierId: string;
  onClose: () => void;
};

export type SupplierActionsMenuProps = {
  supplier: Supplier;
};

// DIVIDER Materials

export type MaterialValues = {
  categoryId: string;
  title: string;
  unit: MaterialUnit;
  // Pounds as typed, turned into a number when sent
  price: string;
  // Empty when the material has no description
  description: string;
  status: MaterialStatus;
};

export type MaterialStatusFilter = MaterialStatus | AllFilter;

export type MaterialUnitFilter = MaterialUnit | AllFilter;

export type MaterialDialogProps = {
  onClose: () => void;
  // The material to edit. Without it, the form creates one.
  material?: Material;
};

export type MaterialActionsMenuProps = {
  material: Material;
};

// DIVIDER Vans

export type VanValues = {
  registrationNumber: string;
  name: string;
  // Empty when the van has no gang
  gangId: string;
  // Empty when the van has no description
  description: string;
  status: VanStatus;
};

export type VanStatusFilter = VanStatus | AllFilter;

export type VanDialogProps = {
  onClose: () => void;
  // The van to edit. Without it, the form creates one.
  van?: Van;
};

export type VanActionsMenuProps = {
  van: Van;
};

// DIVIDER Van stock

// Restock adds to the count, correct replaces it
export type VanStockMode = "restock" | "correct";

export type VanStockValues = {
  vanId: string;
  materialId: string;
  // As typed, turned into a number when sent
  quantity: string;
  // Empty when a restock has no note
  note: string;
};

export type VanStockDialogProps = {
  mode: VanStockMode;
  onClose: () => void;
  // The row the form starts from. Without it, the van and material are chosen in the form.
  vanStock?: VanStock;
};

export type VanStockActionsMenuProps = {
  vanStock: VanStock;
};

export type StockMovementTypeFilter = StockMovementType | AllFilter;

export type StockFilterProps = {
  // The chosen id, or every one
  value: string;
  onChange: (value: string) => void;
};

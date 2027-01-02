import type {
  JobVisitLeaderNote,
  JobVisitMaterialUsed,
  JobVisitMethodStatement,
  JobVisitRiskAssessment,
  JobVisitTimeSheet,
  JobVisitVariation,
} from "@/response-types/jobVisitResponseType";
import type { z } from "zod";
import type {
  getRescheduleSchema,
  JOB_VISIT_STATUS_REASON_SCHEMA,
  getTimeCorrectionSchema,
  getTimeApprovalSchema,
} from "@/constants/jobVisit";
import type {
  ApiErrorResponse,
  SuccessApiResponse,
  CreateJobVisitRequestBody,
  JobVisitOutcomeType,
  JobVisitPlannerBlock,
  JobVisitResponseData,
  JobVisitStatus,
  ListJobVisitsQuery,
} from "@/response-types/jobVisitResponseType";
import type { AllFilter } from "@/types/admin";
import type { Control, FieldErrors, UseFormSetValue } from "react-hook-form";
import type {
  CreateJobRequestBody,
  JobContract,
  JobLocation,
} from "@/response-types/jobResponseType";
import type { CompanyType } from "@/response-types/companyResponseType";
import type { ReactNode } from "react";
import type {
  Job,
  JobSource,
  JobStatus,
  JobType,
} from "@/response-types/jobResponseType";
import type {
  MetricItem,
  StatusBadgeItem,
  StatusTone,
  TimelineItem,
  FormSearchSelectOption,
} from "@/types/ui";

export type PlanningRange = "week" | "day" | "month";

export type PlanningGroupBy = "gang" | "person";

export type PlanningPriority = "24h" | "cmp" | "d7" | "d28" | "prv";

export type PriorityFilter = "all" | PlanningPriority;

export type JobMapFilter = "all" | JobStatus;

export type UnallocatedJob = {
  id: number;
  ref: string;
  address: string;
  priority: PlanningPriority;
  estimatedHours: number;
  // Days from today to the deadline, negative when overdue
  deadlineDays: number;
  deadlineLabel: string;
  deadlineTone: StatusTone;
};

export type BoardGang = {
  name: string;
  leader: string;
  operative: string;
};

export type BoardJobState =
  "scheduled" | "live" | "done" | "overdue" | "blocked";

export type BoardJobStatus = "scheduled" | "live" | "done";

export type BoardJob = {
  id: number;
  // Index in the gang list
  gang: number;
  // 0 for Monday to 4 for Friday
  day: number;
  time: string;
  ref: string;
  address: string;
  priority: PlanningPriority;
  hours: number;
  // Where the job is in its life: scheduled, live or done
  status: BoardJobStatus;
  // What the card shows, which also covers overdue and blocked jobs
  state: BoardJobState;
  // Only set when the deadline is close and the job is not done
  deadlineLabel?: string;
  deadlineTone?: StatusTone;
};

export type ReviewQueueItem = {
  label: string;
  count: number;
  description: string;
  to: string;
};

// Form values match their controls, including the initially empty map location.
export type JobValues = {
  title: string;
  jobType: JobType;
  connectReference: string;
  companyId: string;
  clientId: string;
  contractId: string;
  address: string;
  location: JobLocation | null;
  priorityRuleId: string;
  // YYYY-MM-DD, as a date input holds it
  clientDueDate: string;
  plannedDueDate: string;
  // In pounds
  fixedPrice: string;
  // Why the priority or a due date changed. Only an edit asks for it.
  reason: string;
};

// The details of one record, as its dialog shows them
export type RecordDetails = {
  title: string;
  sections: { heading: string; items: MetricItem[] }[];
};

export type RecordDialogProps = {
  // Names the kind of record, for example "Company"
  label: string;
  // Undefined while it loads, or when it could not be loaded
  record?: RecordDetails;
  isLoading: boolean;
  onClose: () => void;
};

export type RecordDetailsDialogProps = {
  recordId: string;
  onClose: () => void;
};

export type ContractDetailsDialogProps = {
  contract: ContractRef;
  onClose: () => void;
};

// Shows a record's details in place of the current content. Without a view, it goes back.
export type ShowRecordView = (view?: () => ReactNode) => void;

export type RecordDetailsButtonProps = {
  // Names the kind of record, for example "company"
  label: string;
  // True while no record is chosen
  isDisabled: boolean;
  renderDialog: (onClose: () => void) => ReactNode;
};

export type JobActionsMenuProps = {
  job: Job;
};

// What is needed to show and fetch the chosen contract
export type ContractRef = Pick<
  JobContract,
  "_id" | "reference" | "companyId" | "clientId"
>;

export type JobPriorityRuleFieldProps = {
  control: Control<JobValues, unknown, CreateJobRequestBody>;
  errors: FieldErrors<JobValues>;
  // The job being edited
  job?: Job;
};

export type JobPartyFieldsProps = JobPriorityRuleFieldProps & {
  setValue: UseFormSetValue<JobValues>;
  isConnect: boolean;
  companyType?: CompanyType;
};

export type JobEditDialogProps = {
  job: Job;
  onClose: () => void;
};

export type JobRecordDetailsProps = {
  jobId: string;
};

export type JobAssignGangDialogProps = {
  job: Job;
  open: boolean;
  onClose: () => void;
};

export type JobFormProps = {
  source: JobSource;
  onBack: () => void;
};

export type SheetStatus = "pending" | "issue" | "locked";

export type Timesheet = {
  name: string;
  role: "Leader" | "Operative";
  gang: string;
  paidHours: number;
  // Pay per hour, or null when no rate is on file
  rate: number | null;
  status: SheetStatus;
  // What needs attention, shown instead of the status label
  issue?: string;
};

// DIVIDER Job detail ------------------------------------------

export type JobKind = "connect" | "private";

export type JobVisitRow = {
  // Visit number inside the job, used in the visit page path
  number: number;
  date: string;
  gang: string;
  time: string;
  outcome: StatusBadgeItem;
  status: StatusBadgeItem;
};

export type JobSorLine = {
  code: string;
  description: string;
  quantity: number;
  rate: number;
};

export type JobAsset = {
  asset: string;
  size: string;
  condition: string;
  workDone: string;
  sor: string;
  photos: number;
};

export type JobVariationRow = {
  ref: string;
  title: string;
  value: string;
  source: string;
  status: StatusBadgeItem;
};

export type JobScaffoldRow = {
  ref: string;
  site: string;
  detail: string;
  status: StatusBadgeItem;
};

export type JobDocument = {
  name: string;
  detail: string;
  size: string;
};

export type OperativeEvent = {
  when: string;
  who: string;
  action: string;
  detail: string;
  source: "Tablet" | "Office";
};

export type OperativePerson = {
  name: string;
  role: string;
  time: string;
  visits: string;
};

export type JobCost = {
  value: number;
  cost: number;
  rows: MetricItem[];
};

export type ConnectChecklistItem = {
  title: string;
  detail: string;
};

export type JobLocationDetailsProps = {
  location: JobLocation;
};

export type JobDetailData = {
  ref: string;
  kind: JobKind;
  address: string;
  location: JobLocation;
  client: string;
  contract: string;
  priority: string;
  // Deadline for a Connect job, target date for a private job
  deadline: string;
  created: string;
  gang: string;
  accessNotes: string;
  description: string;
  value: number;
  // Connect status, only for a Connect job
  connectStatus?: string;
  hgStatus: StatusBadgeItem;
  reviewStatus: StatusBadgeItem;
  // 0 unallocated, 1 scheduled, 2 live, 3 done
  stage: 0 | 1 | 2 | 3;
  contacts: MetricItem[];
  history: TimelineItem[];
  visits: JobVisitRow[];
  sorLines: JobSorLine[];
  assets: JobAsset[];
  variations: JobVariationRow[];
  scaffold: JobScaffoldRow[];
  documents: JobDocument[];
  photoCount: number;
  cost: JobCost;
  operativeEvents: OperativeEvent[];
  people: OperativePerson[];
  // Things to update by hand in Connect, only for a Connect job
  connectChecklist: ConnectChecklistItem[];
  connectReference: MetricItem[];
};

// DIVIDER Visit detail ------------------------------------------

export type VisitPhoto = {
  caption: string;
  taken: string;
};

export type VisitSorLine = {
  code: string;
  item: string;
  planned: number;
  done: number;
};

export type VisitMaterial = {
  material: string;
  quantity: number;
  source: string;
};

export type VisitDetailData = {
  jobRef: string;
  number: number;
  address: string;
  crew: string;
  window: string;
  outcome: StatusBadgeItem;
  // Total time on site, for example 7h 37m
  timeOnSite: string;
  photos: VisitPhoto[];
  sorLines: VisitSorLine[];
  materials: VisitMaterial[];
  time: MetricItem[];
  audit: TimelineItem[];
};

// DIVIDER Timesheets and invoices ------------------------------------------

export type TimesheetCorrection = {
  who: string;
  job: string;
  from: number;
  to: number;
  reason: string;
  time: string;
};

export type SupplierInvoiceValues = {
  supplier: string;
  invoiceNo: string;
  invoiceDate: string;
  dueDate: string;
  net: string;
  vat: string;
  notes: string;
};

export type AllocationLine = {
  id: number;
  job: string;
  description: string;
  amount: string;
};

export type CreditLine = {
  job: string;
  address: string;
  original: number;
  credit: string;
};

export type StockCheckLine = {
  item: string;
  system: number;
  counted: string;
};

export type VanCheckStatus = "counting" | "not-started" | "reconciled";

export type TimesheetDay = {
  label: string;
  job: string;
  siteIn: string;
  siteOut: string;
  // Hours between site in and site out
  elapsed: number;
  // Unpaid lunch taken off the day
  lunch: number;
  paid: number;
  // Hours of an invoiced job are locked, so they cannot be corrected
  invoiced: boolean;
};

// DIVIDER Supplier invoices ------------------------------------------

export type InvoiceState = "allocated" | "needs-allocation" | "not-entered";

export type SupplierInvoice = {
  supplier: string;
  invoiceNo: string;
  date: string;
  net: number;
  state: InvoiceState;
  // Who entered it and when, empty until it is entered
  enteredBy: string;
};

// What an allocated invoice charged to one job
export type InvoiceJobCharge = {
  job: string;
  address: string;
  amount: number;
};

export type StockCheckVan = {
  van: string;
  lead: string;
  status: VanCheckStatus;
};

export type FollowUpVisitValues = {
  reason: string;
  gang: string;
  note: string;
};

export type JobDetailScaffoldTabProps = {
  job: JobDetailData;
};

export type VisitCorrectionValues = {
  field: string;
  value: string;
  reason: string;
};

export type CompletionFixValues = {
  // Position of the check in the list of checks
  check: string;
  value: string;
  reason: string;
};

// The waiting-for-a-gang tab shows the list, or one of the job screens in its place
export type JobsView = "list" | "connect" | "private";

export type JobVisitValues = {
  title: string;
  visitDate: string;
  notes: string;
  // "" for a normal visit
  variationId: string;
};

// What the visit form submits. The job ID is added on create.
export type JobVisitBody = Omit<CreateJobVisitRequestBody, "jobId"> & {
  variationId: string;
};

// TODO: CreateJobVisitRequestBody in src/response-types has no variationDetails yet. Once it does, use it and delete this
export type CreateVariationVisitRequestBody = CreateJobVisitRequestBody & {
  variationDetails?: { isVariationVisit: boolean; variationId: string };
};

// TODO: API 72 has no query type in src/response-types yet. Once it does, use it and delete this
export type ListAllJobVisitVariationsQuery = {
  search?: string;
  jobId?: string;
  variationId?: string;
  status?: JobVisitVariation["status"];
  page?: number;
  limit?: number;
};

// Sent with the navigation to a job page, to open its new visit dialog for a variation
export type JobPageState = {
  newVisitVariation?: FormSearchSelectOption;
};

export type VariationVisitDetailsProps = {
  // The variation whose work the visit does
  variationId: string;
};

export type JobVisitVariationFieldProps = {
  control: Control<JobVisitValues, unknown, JobVisitBody>;
  // The job the new visit is for
  jobId: string;
  // The variation already chosen, which names it before the list has loaded
  initialOption?: FormSearchSelectOption;
  error?: string;
};

export type JobVisitDialogProps = {
  // The job the visit is for. Needed to create; when editing it is still loading or missing, the API checks the dates.
  job?: Job;
  // The visit to edit. Empty to create a new one.
  visit?: JobVisitResponseData;
  // The variation a new visit is for, already chosen when the dialog opens
  initialVariation?: FormSearchSelectOption;
  open: boolean;
  onClose: () => void;
};

// Pass the job to list its visits, or the gang to list its visits
export type JobVisitsTableProps = {
  jobId?: string;
  gangId?: string;
};

// What is chosen in the filters of the job visits table
export type JobVisitFilters = {
  search: string;
  status: JobVisitStatus | AllFilter;
  // Whether the leader requested scaffolding
  scaffoldingRequired: "true" | "false" | AllFilter;
  plannerBlockStatus: JobVisitPlannerBlock["status"] | AllFilter;
  outcomeType: JobVisitOutcomeType | AllFilter;
  timeSheetStatus:
    NonNullable<ListJobVisitsQuery["timeSheetStatus"]> | AllFilter;
  visitDateFrom: Date | undefined;
  visitDateTo: Date | undefined;
};

export type JobVisitRecordDetailsProps = {
  visitId: string;
  // Set on the scaffold request and variation pages, which have none of the actions of the visit
  requestType?: "scaffolding";
};

export type VisitTimeSheetRecordProps = {
  visitId: string;
};

export type VisitStatusAction = "cancelled" | "postponed";

export type VisitStatusValues = z.infer<typeof JOB_VISIT_STATUS_REASON_SCHEMA>;

export type VariationRejectValues = {
  // Why the client rejected the variation
  reason: string;
  // Images that prove the rejection
  proofs: File[];
};

export type RejectVariationDialogProps = {
  visitId: string;
  variation: JobVisitVariation;
  onClose: () => void;
};

export type VariationPriceValues = {
  // The price in pounds, as typed
  price: string;
};

export type VariationPriceDialogProps = {
  visitId: string;
  variation: JobVisitVariation;
  onClose: () => void;
};

export type VariationApprovalValues = {
  // Images that prove the approval
  proofs: File[];
};

export type ApproveVariationDialogProps = {
  visitId: string;
  variation: JobVisitVariation;
  onClose: () => void;
};

// TODO: API 71 has no types in src/response-types/jobVisitResponseType.ts yet. Once they are added, use them and delete these two
export type VariationRequiresNewVisitRequestBody = {
  requiresNewVisit: boolean;
};

export type VariationRequiresNewVisitResponse =
  | SuccessApiResponse<
      { jobVisit: JobVisitResponseData },
      "Job visit variation updated successfully"
    >
  | ApiErrorResponse;

// The planner's choice on an approved variation, waiting to be confirmed
export type VariationNewVisitChoice = {
  variationId: string;
  requiresNewVisit: boolean;
};

export type VisitStatusDialogProps = {
  visitId: string;
  status: VisitStatusAction;
  onClose: () => void;
};

export type RescheduleVisitValues = z.infer<
  ReturnType<typeof getRescheduleSchema>
>;

export type RescheduleVisitDialogProps = {
  job?: Job;
  visit: JobVisitResponseData;
  onClose: () => void;
};

// DIVIDER Visit details

export type VisitMaterialsUsedProps = {
  materialsUsed: JobVisitMaterialUsed[];
  // The cost the server saved for all of it, in whole pence
  totalInPence?: number;
};

export type VisitRiskAssessmentsProps = {
  riskAssessments: JobVisitRiskAssessment[];
};

export type VisitMethodStatementsProps = {
  methodStatements: JobVisitMethodStatement[];
};

export type VisitLeaderNotesProps = {
  leaderNotes: JobVisitLeaderNote[];
};

export type VisitTimeSheetProps = {
  timeSheets: JobVisitTimeSheet[];
  // Given where the times can be corrected
  onEdit?: (userId: string) => void;
  // What the labour of a completed visit cost, in whole pence. The costs are
  // shown only where this is given
  totalCostInPence?: number;
};

export type VisitTimeSheetDialogProps = {
  visitId: string;
  timeSheets: JobVisitTimeSheet[];
  onClose: () => void;
};

export type VisitTimeEditValues = z.infer<
  ReturnType<typeof getTimeCorrectionSchema>
>;

export type VisitTimeEditDialogProps = {
  visitId: string;
  userId: string;
  timeSheet: JobVisitTimeSheet;
  onClose: () => void;
};

export type VisitTimeApprovalValues = z.infer<
  ReturnType<typeof getTimeApprovalSchema>
>;

export type VisitTimeApproveDialogProps = {
  visitId: string;
  userId: string;
  userName: string;
  // The time worked, the most that can be approved
  workedMinutes: number;
  onClose: () => void;
};

export type VisitCostCardsProps = {
  visit: JobVisitResponseData;
};

export type VisitSorLinesProps = {
  visitId: string;
  // What all the SOR lines of the visit are worth, in whole pence
  totalInPence?: number;
};

export type VisitVariationsProps = {
  visitId: string;
};

export type VariationPdfActionsProps = {
  visitId: string;
  variation: JobVisitVariation;
  // true only while the variation is a draft
  canGenerate: boolean;
  // A fresh link to the saved PDF, null when it cannot be read
  getPdfUrl: (variationId: string) => Promise<string | null>;
};

export type VariationProgressProps = {
  variation: JobVisitVariation;
};

export type VariationListItemProps = {
  variation: JobVisitVariation;
  isSelected: boolean;
  onSelect: (variationId: string) => void;
};

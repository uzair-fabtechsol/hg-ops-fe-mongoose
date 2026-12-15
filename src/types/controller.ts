import type {
  ItemsListItem,
  StatusBadgeItem,
  StatusTone,
  TimelineItem,
} from "@/types/ui";

export type AllocationPriority = "emergency" | "deadline";

export type ScaffoldToAllocate = {
  priority: AllocationPriority;
  item: ItemsListItem;
};

export type ReadyForStrikingItem = {
  title: string;
  description: string;
  status: StatusBadgeItem;
  action: {
    label: string;
    to: string;
    // Filled button for the main action of a row, outline by default
    primary?: boolean;
  };
};

export type InspectionDueRow = {
  scaffold: string;
  site: string;
  gang: string;
  lastInspected: string;
  due: string;
  status: StatusBadgeItem;
  // Scaffolds set to Do Not Use are managed instead of recorded
  isDoNotUse?: boolean;
};

export type WeeklyBillingOverview = {
  batchName: string;
  total: number;
  scaffoldCount: number;
  externalTotal: number;
  status: StatusBadgeItem;
  lastInvoiced?: { batchName: string; total: number };
  // Latest question raised by a director or Accounts
  query?: { role: string; text: string };
};

export type JobRecordRow = {
  scaffold: string;
  // Roofing job the scaffold is for, or "Standalone" for an outside customer
  source: string;
  site: string;
  stage: string;
  documents: StatusBadgeItem[];
};

export type ErectionPriority = "Emergency" | "Deadline" | "Standard";

export type ErectionQueueRow = {
  priority: ErectionPriority;
  request: string;
  address: string;
  type: string;
  waitingDays: number;
};

export type JobStage =
  "alloc" | "erect" | "handed" | "live" | "dismantle" | "struck";

export type ScaffoldJobSafety =
  | { kind: "do-not-use"; failedOn: string }
  | { kind: "not-inspected" }
  | { kind: "pass"; nextDue: string; isDueToday: boolean };

export type ScaffoldJobRow = {
  scaffold: string;
  // Roofing job the scaffold was requested for
  source?: string;
  site: string;
  bookedDay?: string;
  gang: "S1" | "S2";
  member: string;
  stage: JobStage;
  safety: ScaffoldJobSafety;
};

export type BoardQueueJob = {
  id: string;
  title: string;
  description: string;
  tone?: StatusTone;
};

export type BoardGangJob = {
  title: string;
  description: string;
  tone?: StatusTone;
  status: StatusBadgeItem;
  action: { label: string; to: string };
};

export type StandaloneJobValues = {
  customer: string;
  contractReference: string;
  siteAddress: string;
  type: string;
  priority: string;
  agreedValue: string;
  requiredBy: string;
  scopeNotes: string;
};

export type InspectionReportStatus = "review" | "pass" | "fail";

export type InspectionReport = {
  reportId: string;
  scaffold: string;
  site: string;
  gang: string;
  lastInspection: string;
  due: string;
  by: string;
  time: string;
  // Checklist answers: true means the item is fine
  items: { question: string; isOk: boolean }[];
  findings: string;
  tagPhoto: string;
  photos: string[];
  status: InspectionReportStatus;
  reviewedOn?: string;
};

export type InspectionReviewValues = {
  tagConfirmed: boolean;
  note: string;
};

export type InspectionRegisterRow = {
  scaffold: string;
  site: string;
  gang: string;
  lastInspected: string;
  due: string;
  // Days until the inspection is due, negative when overdue
  daysLeft: number;
  isDoNotUse?: boolean;
  // A submitted report that waits for the controller
  hasReportToReview?: boolean;
  allocatedTo?: string;
};

export type RemedialStatus = "open" | "fixed" | "closed";

export type RemedialAction = {
  reportId: string;
  scaffold: string;
  site: string;
  findings: string;
  failedItems: string[];
  // The lead of the gang that owns the scaffold
  owner: string;
  failedOn: string;
  status: RemedialStatus;
  // A new report from the gang that waits for the controller
  hasFollowUpToReview?: boolean;
};

export type RemedialProgress = "open" | "fixed" | "none";

export type DoNotUseItem = {
  scaffold: string;
  site: string;
  since: string;
  reason: string;
  // The gang lead who owns the remedial action
  owner: string;
  remedial: RemedialProgress;
  // A new inspection report from the gang that waits for the controller
  pendingReportId?: string;
};

export type DoNotUseValues = {
  scaffold: string;
  reason: string;
};

export type StrikeStatus = "awaiting" | "blocked" | "authorised" | "struck";

export type StrikeReviewRow = {
  scaffold: string;
  site: string;
  roofingJob: string;
  roofingCompleted: string;
  // When the gang tablet placed the scaffold in strike review
  placed: string;
  // The hold that blocks the strike, if any
  hold?: string;
  status: StrikeStatus;
};

export type HoldType = "extended-hire" | "other-contractor";

export type Hold = {
  scaffold: string;
  site: string;
  type: HoldType;
  reason: string;
  until: string;
  addedBy: string;
};

export type HoldValues = {
  scaffold: string;
  type: string;
  reason: string;
  until: string;
};

export type BillingStatus = "draft" | "sent" | "reapproval";

export type BillingLine = {
  scaffold: string;
  // Roofing job the scaffold was for, or a note for a standalone job
  source: string;
  site: string;
  handover: string;
  value: number;
  // Standalone jobs for outside customers are reported apart
  isExternal?: boolean;
};

// DIVIDER Scaffold record ------------------------------------------

export type ScaffoldInspection = {
  reportId: string;
  by: string;
  time: string;
  status: InspectionReportStatus;
  hasTagPhoto: boolean;
  findings?: string;
  isHandover?: boolean;
};

export type PreviousInspection = {
  date: string;
  by: string;
  isPass: boolean;
};

export type HandoverDetails = {
  handedOverBy: string;
  handedOverAt: string;
  receivedBy: string;
  loading: string;
  notes: string;
  // Captions of the photos the gang took on the tablet
  photos: string[];
};

// What the scaffold record shows on top of the row in the scaffold jobs list
export type ScaffoldDetail = {
  scaffold: string;
  client: string;
  type: string;
  priority: string;
  // Request raised by the planner for this scaffold
  requestRef?: string;
  // Client-approved value, empty until it is set
  value: number | null;
  billedIn?: string;
  handedOverOn?: string;
  lastInspection?: string;
  doNotUseReason?: string;
  holds: string[];
  inspections: ScaffoldInspection[];
  previousInspections: PreviousInspection[];
  // Newest first
  history: TimelineItem[];
  handover?: HandoverDetails;
};

export type InspectionRecordValues = {
  inspector: string;
  dateTime: string;
  reason: string;
  result: "pass" | "fail";
  findings: string;
  remedialAction: string;
  remedialOwner: string;
  remedialDue: string;
  isTagUpdated: boolean;
};

export type ScaffoldHandoverValues = {
  loading: string;
  notes: string;
  // The name of the attached NASC sheet, empty until one is attached
  nascFile: string;
};

// The value is typed as text and saved as a number
export type BillingValueValues = { value: string };

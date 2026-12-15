import type {
  ChartSegment,
  ItemsListItem,
  StatusBadgeItem,
  StatusTone,
  TimelineItem,
} from "@/types/ui";

export type JobCostRow = {
  job: string;
  // For example PRIVATE or EXTERNAL
  tag?: string;
  detail: string;
  company: "roofing" | "scaffolding";
  client: string;
  contract?: string;
  gang: string;
  clientValue: number;
  totalCost: number;
};

export type JobCostLabourRow = {
  operative: string;
  role: string;
  hours: number;
  rate: number;
};

export type JobCostMaterialRow = {
  item: string;
  source: string;
  cost: number;
};

export type JobCostDetailRecord = {
  job: string;
  address: string;
  summary: string;
  clientValue: number;
  visits: number;
  hoursOnSite: number;
  labour: JobCostLabourRow[];
  materials: JobCostMaterialRow[];
};

export type BillingBatchLine = {
  scaffold: string;
  source: string;
  site: string;
  handover: string;
  value: number;
  isExternal: boolean;
};

export type BillingBatch = {
  reference: string;
  lines: BillingBatchLine[];
  activity: TimelineItem[];
};

export type ActivityFeedFilter = "all" | "roofing" | "scaffolding" | "alerts";

export type ActivityFeedItem = ItemsListItem & {
  company: "roofing" | "scaffolding";
  isAlert?: boolean;
};

export type CompletionDay = {
  day: number;
  // 0 is Sunday and 6 is Saturday
  weekday: number;
  completed: number;
  uncompleted: number;
};

export type CompletionMonth = {
  value: string;
  label: string;
  shortMonth: string;
  days: CompletionDay[];
};

export type CompletionShow = "both" | "completed" | "uncompleted";

export type CompletionView = "day" | "week";

export type CompletionPeriod = {
  label: string;
  completed: number;
  uncompleted: number;
};

export type OperativeRow = {
  name: string;
  role?: string;
  gang: string;
  status: StatusBadgeItem;
  activeJob: string;
  since: string;
};

export type JobPipelineRow = {
  company: string;
  summary: string;
  segments: ChartSegment[];
};

export type ScaffoldInspectionRow = {
  scaffold: string;
  site: string;
  gang: string;
  lastInspected: string;
  result: "pass" | "fail";
  nextDue: string;
  status: StatusBadgeItem;
};

export type ContractPriorityRow = {
  category: string;
  live: number;
  scheduled: number;
  unallocated: number;
  unallocatedTone?: StatusTone;
  overdue: number;
  overdueTone?: StatusTone;
};

export type WeeklyBillingSummary = {
  message: string;
  amount: string;
  details: string;
};

export type GroupViewRow = {
  metric: string;
  roofing: string;
  scaffolding: string;
  combined: string;
  intercompany: string;
  group: string;
  // Colours the Group figure, for example the profit row
  groupTone?: StatusTone;
};

export type ClientReportRow = {
  client: string;
  company: "roofing" | "scaffolding";
  jobs: number;
  clientValue: number;
  cost: number;
};

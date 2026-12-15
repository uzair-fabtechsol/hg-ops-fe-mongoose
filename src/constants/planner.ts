import { Home, Link as LinkIcon } from "lucide-react";
import { z } from "zod";

import type {
  BoardJobState,
  JobMapFilter,
  JobsView,
  PlanningPriority,
  PriorityFilter,
} from "@/types/planner";
import type { LinkCardItem, StatusTone } from "@/types/ui";
import type { JobStatus } from "@/response-types/jobResponseType";

export const JOB_MAP_STATUS_FILTERS: {
  value: JobMapFilter;
  label: string;
}[] = [
  { value: "all", label: "All jobs" },
  { value: "new", label: "Unallocated" },
  { value: "allocated", label: "Allocated" },
  { value: "inProgress", label: "In Progress" },
  { value: "completed", label: "Completed" },
];

export const JOB_MAP_STATUS_LABELS: Record<JobStatus, string> = {
  new: "Unallocated",
  allocated: "Allocated",
  inProgress: "In Progress",
  completed: "Completed",
};

export const JOB_MAP_STATUS_TONES: Record<JobStatus, StatusTone> = {
  new: "danger",
  allocated: "neutral",
  inProgress: "success",
  completed: "neutral",
};

export const JOB_MAP_STATUS_COLORS: Record<JobStatus, string> = {
  new: "var(--destructive)",
  allocated: "var(--info)",
  inProgress: "var(--success)",
  completed: "var(--muted-foreground)",
};

export const JOB_MAP_LEGEND_ITEMS: { status: JobStatus; label: string }[] = [
  { status: "new", label: "Unallocated" },
  { status: "allocated", label: "Allocated" },
  { status: "inProgress", label: "In Progress" },
  { status: "completed", label: "Completed" },
];

// Most urgent first, used to sort the jobs waiting to be scheduled
export const PRIORITY_ORDER: PlanningPriority[] = [
  "24h",
  "cmp",
  "d7",
  "d28",
  "prv",
];

export const PRIORITY_TAGS: Record<
  PlanningPriority,
  {
    label: string;
    variant: "danger" | "warning" | "default" | "secondary" | "outline";
  }
> = {
  "24h": { label: "24H", variant: "danger" },
  cmp: { label: "CMP", variant: "warning" },
  d7: { label: "7D", variant: "default" },
  d28: { label: "28D", variant: "secondary" },
  prv: { label: "PRV", variant: "outline" },
};

export const PRIORITY_FILTERS: { value: PriorityFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "24h", label: "24-hour" },
  { value: "cmp", label: "Complaint" },
  { value: "d7", label: "7-day" },
  { value: "d28", label: "28-day" },
  { value: "prv", label: "Private" },
];

export const BOARD_STATE_CLASSES: Record<
  BoardJobState,
  { border: string; background: string; swatch: string }
> = {
  scheduled: {
    border: "border-l-primary-light",
    background: "bg-card",
    swatch: "bg-primary-light",
  },
  live: {
    border: "border-l-success",
    background: "bg-success-soft",
    swatch: "bg-success",
  },
  overdue: {
    border: "border-l-destructive",
    background: "bg-danger-soft",
    swatch: "bg-destructive",
  },
  blocked: {
    border: "border-l-destructive",
    background: "bg-danger-soft",
    swatch: "bg-destructive",
  },
  done: {
    border: "border-l-muted-foreground",
    background: "bg-card opacity-60",
    swatch: "bg-muted-foreground",
  },
};

// Small label shown on a job card for states that need attention
export const BOARD_STATE_BADGES: Partial<
  Record<
    BoardJobState,
    { label: string; variant: "success" | "danger" | "secondary" }
  >
> = {
  live: { label: "LIVE", variant: "success" },
  overdue: { label: "OVERDUE", variant: "danger" },
  blocked: { label: "BLOCKED", variant: "danger" },
  done: { label: "DONE", variant: "secondary" },
};

// Hours after which a gang day is flagged as over a full day
export const FULL_DAY_HOURS = 8;
export const FULL_WEEK_HOURS = 40;

export const FOLLOW_UP_VISIT_SCHEMA = z.object({
  reason: z.string(),
  gang: z.string(),
  // The note is mandatory, because the follow-up is audited
  note: z.string().trim().min(1, "A note is mandatory."),
});

export const SCAFFOLD_APPROVAL_SCHEMA = z.object({
  source: z.string(),
  // The client name is required, because the approval is audited
  approvedBy: z.string().trim().min(1, "Enter who approved it."),
});

export const VISIT_CORRECTION_SCHEMA = z.object({
  field: z.string(),
  value: z.string().trim(),
  // A reason is required, because every correction is audited
  reason: z.string().trim().min(1, "A reason is required."),
});

export const COMPLETION_FIX_SCHEMA = z.object({
  check: z.string(),
  value: z.string(),
  // A reason is required, because every fix is audited
  reason: z.string().trim().min(1, "A reason is required."),
});

export const PAIRING_SCHEMA = z.object({
  gang: z.string(),
  whoIsOff: z.string(),
  coverFrom: z.string(),
  dates: z.string(),
  // A reason is required, because every change is recorded
  reason: z.string().trim().min(1, "A reason is required."),
});

// Each card swaps the waiting-for-a-gang tab to the matching job screen
export const CREATE_JOB_CARDS: (LinkCardItem & {
  view: Exclude<JobsView, "list">;
})[] = [
  {
    title: "Job from Connect",
    description:
      "A work order email arrived. Copy it in with its Connect number.",
    icon: LinkIcon,
    tone: "success",
    view: "connect",
  },
  {
    title: "Private job",
    description: "A customer rang the office. Fixed price, no Connect number.",
    icon: Home,
    tone: "success",
    view: "private",
  },
];

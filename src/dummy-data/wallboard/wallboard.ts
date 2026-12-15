import type { MetricItem } from "@/types/ui";
import type {
  WallboardAlert,
  WallboardGang,
  WallboardProgress,
  WallboardScaffoldGang,
  WallboardSummary,
} from "@/types/wallboard";

export const WALLBOARD_SUMMARY: WallboardSummary[] = [
  {
    label: "Live now",
    value: 7,
    icon: "live",
    description: "5 roofing · 2 scaffolding",
  },
  {
    label: "Scheduled",
    value: 9,
    icon: "scheduled",
    description: "Allocated, not started",
  },
  {
    label: "Unallocated · roofing",
    value: 4,
    icon: "unallocated",
    description: "1 urgent",
  },
  {
    label: "Scaffold backlog",
    value: 164,
    icon: "backlog",
    description: "Waiting for a gang",
  },
  {
    label: "Overdue",
    value: 3,
    icon: "overdue",
    description: "2 jobs · 1 inspection",
  },
];

export const WALLBOARD_GANGS: WallboardGang[] = [
  {
    id: "R1",
    crew: "A. Murphy / D. Reilly",
    headline: "JOB-1042 · 14 Mill Lane",
    status: { label: "On site · 1/3", tone: "success" },
    jobsDone: 1,
    jobsTotal: 3,
  },
  {
    id: "R2",
    crew: "S. Walsh / P. Kane",
    headline: "JOB-1047 · RAMS check failed",
    status: { label: "Blocked · 0/2", tone: "danger" },
    jobsDone: 0,
    jobsTotal: 2,
  },
  {
    id: "R3",
    crew: "T. Doyle / M. Quinn",
    headline: "JOB-1039 · 8 Church Road",
    status: { label: "Running late · 1/2", tone: "warning" },
    jobsDone: 1,
    jobsTotal: 2,
  },
  {
    id: "R4",
    crew: "J. Byrne / C. Flynn",
    headline: "JOB-1051 · 22 Park Avenue",
    status: { label: "Next 13:00 · 2/3", tone: "neutral" },
    jobsDone: 2,
    jobsTotal: 3,
  },
  {
    id: "R5",
    crew: "L. Kelly / R. Burke",
    headline: "All jobs done",
    status: { label: "Finished · 2/2", tone: "success" },
    jobsDone: 2,
    jobsTotal: 2,
  },
  {
    id: "R6",
    crew: "E. Ryan / N. Hayes",
    headline: "Nothing scheduled today",
    status: { label: "No jobs · 0/0", tone: "neutral" },
    jobsDone: 0,
    jobsTotal: 0,
  },
];

export const WALLBOARD_SCAFFOLD_GANGS: WallboardScaffoldGang[] = [
  {
    id: "S1",
    task: "Erecting",
    headline: "SCR-208 · 5 High Street",
    openTasks: 2,
    tone: "success",
  },
  {
    id: "S2",
    task: "Do Not Use",
    headline: "SCR-173 · 31 Station Road",
    openTasks: 1,
    tone: "danger",
  },
];

export const WALLBOARD_SCAFFOLD_METRICS: MetricItem[] = [
  { label: "Inspections due", value: 3, tone: "danger" },
  { label: "Do Not Use", value: 1, tone: "danger" },
  { label: "Scaffolds live", value: 18, tone: "success" },
];

export const WALLBOARD_PROGRESS: WallboardProgress = {
  completePercent: 38,
  roofing: { done: 6, live: 5, scheduled: 4, blocked: 1 },
  scaffolding: { done: 4, live: 2, allocated: 3 },
};

export const WALLBOARD_ALERTS: WallboardAlert[] = [
  {
    id: "dnu",
    title: "DO NOT USE: SCR-173",
    description: "31 Station Road · do not climb",
    tone: "danger",
  },
  {
    id: "blocked",
    title: "Job blocked: JOB-1047",
    description: "R2 · RAMS check failed",
    tone: "danger",
  },
  {
    id: "inspection",
    title: "1 scaffold inspection overdue",
    description: "Seven-day rule",
    tone: "danger",
  },
  {
    id: "overdue",
    title: "Overdue: JOB-1039",
    description: "8 Church Road · 2 days past deadline",
    tone: "warning",
  },
  {
    id: "urgent",
    title: "1 urgent job without a gang",
    description: "Roofing planners to allocate",
    tone: "warning",
  },
];

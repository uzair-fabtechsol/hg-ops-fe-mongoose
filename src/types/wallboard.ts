import type { StatCardItem, StatusBadgeItem, StatusTone } from "@/types/ui";

export type WallboardGang = {
  id: string;
  // Gang leader and mate, for example "A. Murphy / D. Reilly"
  crew: string;
  // Job reference and street, or a short message when there is no job
  headline: string;
  status: StatusBadgeItem;
  jobsDone: number;
  jobsTotal: number;
};

export type WallboardScaffoldGang = {
  id: string;
  task: string;
  headline: string;
  openTasks: number;
  tone: StatusTone;
};

export type WallboardAlert = {
  id: string;
  title: string;
  description: string;
  tone: "danger" | "warning";
};

export type WallboardProgress = {
  completePercent: number;
  roofing: { done: number; live: number; scheduled: number; blocked: number };
  scaffolding: { done: number; live: number; allocated: number };
};

export type WallboardSummary = Omit<StatCardItem, "icon"> & {
  icon: "live" | "scheduled" | "unallocated" | "backlog" | "overdue";
};

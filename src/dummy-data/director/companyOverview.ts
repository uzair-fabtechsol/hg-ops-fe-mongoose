import type { MetricItem } from "@/types/ui";

export const ROOFING_OVERVIEW: MetricItem[] = [
  { label: "Jobs today", value: 17 },
  { label: "Completed", value: 12, tone: "success" },
  { label: "Live now", value: 5, tone: "success" },
  { label: "Unallocated", value: 6, tone: "warning" },
  { label: "Overdue", value: 3, tone: "danger" },
  { label: "Blocked (RAMS)", value: 1, tone: "danger" },
];

export const SCAFFOLDING_OVERVIEW: MetricItem[] = [
  { label: "Erecting / allocated", value: 2, tone: "warning" },
  { label: "Scaffolds live", value: 6, tone: "success" },
  { label: "Being struck", value: 1 },
  { label: "Do Not Use", value: 1, tone: "danger" },
  { label: "Inspections due", value: 3, tone: "warning" },
  { label: "Erection backlog", value: 164, tone: "warning" },
];

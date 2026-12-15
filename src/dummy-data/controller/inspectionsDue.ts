import type { InspectionDueRow } from "@/types/controller";
import type { MetricItem } from "@/types/ui";

export const INSPECTION_COUNTS: MetricItem[] = [
  { label: "Overdue / Do Not Use", value: 1, tone: "danger" },
  { label: "Due today", value: 2, tone: "warning" },
  { label: "Due in 1 day", value: 1, tone: "warning" },
  { label: "Due in 2 days", value: 1, tone: "success" },
  { label: "Due in 3 days", value: 2, tone: "success" },
];

export const REPORTS_TO_REVIEW = 1;

export const INSPECTIONS_DUE: InspectionDueRow[] = [
  {
    scaffold: "SC-0344",
    site: "Mill Lane, Leeds",
    gang: "S2",
    lastInspected: "9 Oct",
    due: "16 Oct",
    status: { label: "Do Not Use", tone: "danger" },
    isDoNotUse: true,
  },
  {
    scaffold: "SC-0362",
    site: "12 Kirkstall Rd, Leeds",
    gang: "S1",
    lastInspected: "13 Oct",
    due: "20 Oct",
    status: { label: "Due today", tone: "warning" },
  },
  {
    scaffold: "SC-0370",
    site: "17 Kirkgate, Leeds",
    gang: "S2",
    lastInspected: "13 Oct",
    due: "20 Oct",
    status: { label: "Due today", tone: "warning" },
  },
  {
    scaffold: "SC-0366",
    site: "8 Water St, Leeds",
    gang: "S1",
    lastInspected: "14 Oct",
    due: "21 Oct",
    status: { label: "Due in 1 d", tone: "warning" },
  },
  {
    scaffold: "SC-0358",
    site: "40 Bridge St, Leeds",
    gang: "S2",
    lastInspected: "15 Oct",
    due: "22 Oct",
    status: { label: "Due in 2 d", tone: "success" },
  },
];

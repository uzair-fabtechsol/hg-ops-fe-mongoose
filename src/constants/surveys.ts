import type { PlanningPriority } from "@/types/planner";
import type { SurveyStatus } from "@/types/surveys";
import type { StatusTone } from "@/types/ui";

export const SURVEY_STATUS_BADGES: Record<
  SurveyStatus,
  { label: string; tone: StatusTone }
> = {
  new: { label: "Not started", tone: "neutral" },
  draft: { label: "Survey in progress", tone: "warning" },
  submitted: { label: "Proposal: pending planner review", tone: "warning" },
  approved: { label: "Approved by the planner", tone: "success" },
  returned: { label: "Returned: needs changes", tone: "danger" },
};

// The text of a filter chip, the count is added after it
export const SURVEY_FILTER_LABELS = {
  all: "All",
  new: "Not started",
  draft: "In progress",
  submitted: "Pending review",
  approved: "Approved",
  returned: "Returned",
} as const;

export const PRIORITY_NAMES: Record<PlanningPriority, string> = {
  "24h": "24-hour emergency",
  cmp: "Complaint",
  d7: "7-day",
  d28: "28-day",
  prv: "Private",
};

// Most urgent first, used to order jobs with the same deadline state
export const PRIORITY_ORDER: PlanningPriority[] = [
  "24h",
  "cmp",
  "d7",
  "d28",
  "prv",
];

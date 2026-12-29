// IMPORTS
import type { JobVisitHistoryAction } from "@/response-types/jobVisitResponseType";
import type { StatusTone } from "@/types/ui";

// CONSTANTS
export const VISIT_HISTORY_PER_PAGE = 10;

// The columns of the changes of one entry, with fixed widths so they line up from entry to entry
export const VISIT_HISTORY_COLUMNS = [
  { label: "Field", className: "w-1/5 px-4" },
  { label: "Item", className: "w-1/5 px-4" },
  { label: "Before", className: "w-[30%] px-4" },
  { label: "After", className: "w-[30%] px-4" },
];

export const VISIT_HISTORY_ACTIONS: Record<
  JobVisitHistoryAction,
  { label: string; tone: StatusTone }
> = {
  created: { label: "Visit created", tone: "neutral" },
  updated: { label: "Visit updated", tone: "neutral" },
  deleted: { label: "Visit deleted", tone: "danger" },
  cancelled: { label: "Visit cancelled", tone: "danger" },
  postponed: { label: "Visit postponed", tone: "warning" },
  rescheduled: { label: "Visit planned again", tone: "neutral" },
  timersStarted: { label: "Timers started", tone: "success" },
  timerPaused: { label: "Timer paused", tone: "warning" },
  timersPaused: { label: "Timers paused", tone: "warning" },
  timerResumed: { label: "Timer resumed", tone: "success" },
  timersResumed: { label: "Timers resumed", tone: "success" },
  timerStoppedEarly: { label: "Left early", tone: "danger" },
  timesCorrected: { label: "Time corrected", tone: "warning" },
  arrivedAtField: { label: "Arrived at field", tone: "success" },
  riskAssessmentAnswered: { label: "Question answered", tone: "neutral" },
  riskAssessmentAnswerChanged: { label: "Answer changed", tone: "warning" },
  riskAssessmentAdded: { label: "Question added", tone: "neutral" },
  riskAssessmentChanged: { label: "Question changed", tone: "neutral" },
  riskAssessmentDeleted: { label: "Question deleted", tone: "danger" },
  methodStatementAdded: { label: "Method step added", tone: "neutral" },
  methodStatementChanged: { label: "Method step changed", tone: "neutral" },
  methodStatementDeleted: { label: "Method step deleted", tone: "danger" },
  leaderNoteAdded: { label: "Leader note added", tone: "neutral" },
  leaderNoteChanged: { label: "Leader note changed", tone: "neutral" },
  leaderNoteDeleted: { label: "Leader note deleted", tone: "danger" },
  beforePhotosAdded: { label: "Before photos added", tone: "neutral" },
  beforePhotosDeleted: { label: "Before photos deleted", tone: "danger" },
  afterPhotosAdded: { label: "After photos added", tone: "neutral" },
  afterPhotosDeleted: { label: "After photos deleted", tone: "danger" },
  summaryAdded: { label: "Summary added", tone: "neutral" },
  summaryChanged: { label: "Summary changed", tone: "neutral" },
  summaryDeleted: { label: "Summary deleted", tone: "danger" },
  sorQuantityRecorded: { label: "SOR quantity recorded", tone: "neutral" },
  sorLinesAdded: { label: "SOR lines added", tone: "neutral" },
  materialRecorded: { label: "Material recorded", tone: "neutral" },
  completed: { label: "Visit completed", tone: "success" },
  brandedPdfSaved: { label: "Report saved", tone: "success" },
  unblocked: { label: "Block removed", tone: "success" },
};

// The names of the changed values. A value not listed shows its own name in title case
export const VISIT_HISTORY_FIELD_LABELS: Record<string, string> = {
  visitDate: "Visit date",
  visitNumber: "Visit number",
  isOutOfRange: "Out of range",
  plannerBlock: "Planner block",
  ramsCompleted: "RAMS completed",
  arrivedAtFieldAt: "Arrived at field",
  brandedPdf: "Report",
  isPdfGenerated: "Report saved",
  beforePhotos: "Before photo",
  afterPhotos: "After photo",
  methodStatements: "Method step",
  riskAssessments: "Question",
  leaderNotes: "Leader note",
  sorLines: "SOR line",
  materialsUsed: "Material",
  visitTimeSheet: "Time sheet",
  events: "Timer",
  questionText: "Question",
  hazardTitle: "Hazard",
  helpText: "Help text",
  amountUsed: "Amount used",
  startedAt: "Started",
  endedAt: "Ended",
  occurredAt: "At",
};

// The values of a whole added or removed item that are shown, in this order. Ids and other values are left out
export const VISIT_HISTORY_ITEM_KEYS = [
  "title",
  "hazardTitle",
  "questionText",
  "helpText",
  "description",
  "answer",
  "code",
  "quantity",
  "amountUsed",
  "unit",
  "type",
  "status",
  "startedAt",
  "endedAt",
  "occurredAt",
  "reason",
  "photos",
  "images",
];

export const VISIT_HISTORY_PHOTO_FIELDS = [
  "beforePhotos",
  "afterPhotos",
  "photos",
  "images",
];
// Values that are codes, such as "noAccess", and are shown as words
export const VISIT_HISTORY_CODE_KEYS = ["type", "status", "answer"];

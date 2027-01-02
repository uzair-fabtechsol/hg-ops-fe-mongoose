// IMPORTS
import type { JobVisitHistoryAction } from "@/response-types/jobVisitResponseType";
import type { StatusTone } from "@/types/ui";

// CONSTANTS
export const VISIT_HISTORY_PER_PAGE = 10;

// The label follows the name of the person: "Sam Carter started the timers"
export const VISIT_HISTORY_ACTIONS: Record<
  JobVisitHistoryAction,
  { label: string; tone: StatusTone }
> = {
  created: { label: "created the visit", tone: "neutral" },
  updated: { label: "updated the visit", tone: "neutral" },
  deleted: { label: "deleted the visit", tone: "danger" },
  cancelled: { label: "cancelled the visit", tone: "danger" },
  postponed: { label: "postponed the visit", tone: "warning" },
  rescheduled: { label: "planned the visit again", tone: "neutral" },
  timersStarted: { label: "started the timers", tone: "success" },
  timerPaused: { label: "paused a timer", tone: "warning" },
  timersPaused: { label: "paused the timers", tone: "warning" },
  timerResumed: { label: "resumed a timer", tone: "success" },
  timersResumed: { label: "resumed the timers", tone: "success" },
  timerStoppedEarly: { label: "stopped a timer early", tone: "danger" },
  timesCorrected: { label: "corrected a time", tone: "warning" },
  timeSheetApproved: { label: "approved a time sheet", tone: "success" },
  arrivedAtField: {
    label: "recorded the arrival at the field",
    tone: "success",
  },
  scaffoldingRequested: { label: "requested scaffolding", tone: "warning" },
  variationSubmitted: { label: "submitted a variation", tone: "warning" },
  variationChanged: { label: "changed a variation", tone: "neutral" },
  variationDeleted: { label: "deleted a variation", tone: "danger" },
  variationRejected: { label: "rejected a variation", tone: "danger" },
  variationPdfSaved: { label: "saved a variation PDF", tone: "success" },
  variationSubmittedInConnect: {
    label: "submitted a variation in Connect",
    tone: "warning",
  },
  variationApproved: { label: "approved a variation", tone: "success" },
  variationRequiresNewVisitSet: {
    label: "said whether a variation needs a new visit",
    tone: "neutral",
  },
  riskAssessmentAnswered: {
    label: "answered a risk question",
    tone: "neutral",
  },
  riskAssessmentAnswerChanged: {
    label: "changed a risk answer",
    tone: "warning",
  },
  riskAssessmentAdded: { label: "added a risk question", tone: "neutral" },
  riskAssessmentChanged: { label: "changed a risk question", tone: "neutral" },
  riskAssessmentDeleted: { label: "deleted a risk question", tone: "danger" },
  methodStatementAdded: { label: "added a method step", tone: "neutral" },
  methodStatementChanged: { label: "changed a method step", tone: "neutral" },
  methodStatementDeleted: { label: "deleted a method step", tone: "danger" },
  leaderNoteAdded: { label: "added a leader note", tone: "neutral" },
  leaderNoteChanged: { label: "changed a leader note", tone: "neutral" },
  leaderNoteDeleted: { label: "deleted a leader note", tone: "danger" },
  beforePhotosAdded: { label: "added before photos", tone: "neutral" },
  beforePhotosDeleted: { label: "deleted before photos", tone: "danger" },
  afterPhotosAdded: { label: "added after photos", tone: "neutral" },
  afterPhotosDeleted: { label: "deleted after photos", tone: "danger" },
  summaryAdded: { label: "added the summary", tone: "neutral" },
  summaryChanged: { label: "changed the summary", tone: "neutral" },
  summaryDeleted: { label: "deleted the summary", tone: "danger" },
  sorQuantityRecorded: { label: "recorded an SOR quantity", tone: "neutral" },
  sorLinesAdded: { label: "added SOR lines", tone: "neutral" },
  materialRecorded: { label: "recorded the material used", tone: "neutral" },
  completed: { label: "completed the visit", tone: "success" },
  brandedPdfSaved: { label: "saved the visit report", tone: "success" },
  unblocked: { label: "removed the block", tone: "success" },
};

// The names of the changed values. A value not listed shows its own name in title case
export const VISIT_HISTORY_FIELD_LABELS: Record<string, string> = {
  visitDate: "Visit date",
  visitNumber: "Visit number",
  isOutOfRange: "Out of range",
  plannerBlock: "Planner block",
  ramsCompleted: "RAMS completed",
  arrivedAtFieldAt: "Arrived at field",
  scaffoldingRequired: "Scaffolding required",
  brandedPdf: "Report",
  isPdfGenerated: "Report saved",
  beforePhotos: "Before photo",
  afterPhotos: "After photo",
  methodStatements: "Method step",
  riskAssessments: "Question",
  leaderNotes: "Leader note",
  variations: "Variation",
  rejectionReason: "Rejection reason",
  rejectionProofs: "Rejection proof",
  pdf: "PDF",
  approvedProofs: "Approval proof",
  totalPriceInPence: "Total price",
  requiresNewVisit: "Needs a new visit",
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
  totalMinutesWorked: "Time worked",
  timeSheetApproved: "Approved",
  totalMinutesApproved: "Approved time",
  approvalReason: "Reason",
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
  "rejectionProofs",
  "pdf",
  "approvedProofs",
  "totalPriceInPence",
  "requiresNewVisit",
];

export const VISIT_HISTORY_PHOTO_FIELDS = [
  "beforePhotos",
  "afterPhotos",
  "photos",
  "images",
  "rejectionProofs",
  "approvedProofs",
];
// Values that are codes, such as "noAccess", and are shown as words
export const VISIT_HISTORY_CODE_KEYS = ["type", "status", "answer"];

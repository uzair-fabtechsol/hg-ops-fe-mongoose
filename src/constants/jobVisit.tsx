// IMPORTS
import { z } from "zod";
import { isPrice } from "@/constants/job";

import StatusBadge from "@/components/common/StatusBadge";
import {
  VISIT_TIMER_EVENT_CLASSES,
  VISIT_TIMER_EVENT_LABELS,
  VISIT_OUTCOME_OPTIONS,
  VARIATION_IMAGE_TYPES,
  VARIATION_MAX_IMAGES,
} from "@/constants/operativeJob";
import { EMPTY_VALUE } from "@/constants/ui";
import { ALL_FILTER } from "@/constants/user";
import type { Job } from "@/response-types/jobResponseType";
import type {
  JobVisitResponseData,
  JobVisitStatus,
  JobVisitTimerEvent,
  JobVisitVariation,
} from "@/response-types/jobVisitResponseType";
import type {
  AppFilterItem,
  AppTableColumn,
  StatusBadgeItem,
  StatusTone,
} from "@/types/ui";
import { formatDuration, getUtcToday, toInputDate } from "@/utils/date";
import {
  camelToTitleCase,
  formatDateTime,
  formatUtcDate,
} from "@/utils/format";
import type { JobVisitFilters, JobVisitValues } from "@/types/planner";
import { toApprovedMinutes } from "@/utils/visitTimer";

// CONSTANTS
// The timer events of one person's time sheet, in the order they happened
export const VISIT_TIMER_EVENT_COLUMNS: AppTableColumn<JobVisitTimerEvent>[] = [
  {
    key: "type",
    label: "Event",
    render: ({ type }) => (
      <span
        className={`inline-block w-20 rounded-sm py-0.5 text-center text-xs font-semibold ${VISIT_TIMER_EVENT_CLASSES[type]}`}
      >
        {VISIT_TIMER_EVENT_LABELS[type]}
      </span>
    ),
  },
  {
    key: "occurredAt",
    label: "Time",
    render: ({ occurredAt }) => formatDateTime(occurredAt),
  },
  { key: "reason", label: "Reason" },
  {
    key: "byUserDetails",
    label: "Recorded by",
    render: ({ byUserDetails }) => byUserDetails?.fullName ?? EMPTY_VALUE,
  },
];

export const JOB_VISIT_FORM_DEFAULT_VALUES: JobVisitValues = {
  title: "",
  visitDate: "",
  notes: "",
  variationId: "",
};

// The choice for a visit that is not for a variation
export const NO_VARIATION_OPTION = {
  value: "",
  label: "No variation (normal visit)",
};

// NOTE: a visit cannot be planned for a day that has passed. A visit being edited may keep its own date, so its notes can still change.
export const getJobVisitSchema = (currentDate?: string) =>
  z.object({
    title: z.string().trim().min(1, "Enter the title"),
    visitDate: z
      .string()
      .min(1, "Choose the visit date")
      .refine(
        (date) => date === currentDate || date >= toInputDate(new Date()),
        "The visit date cannot be in the past. Choose today or a later day",
      ),
    notes: z
      .string()
      .trim()
      .transform((notes) => notes || undefined),
    variationId: z.string(),
  });

// HELPER FUNCTIONS
// The API returns date-times; the date inputs and the checks use the day
const toDay = (date: string) => date.slice(0, 10);

// NOTE: the dates never stop a visit (the API only tags it as out of range), so this is a warning and not a form error
// FUNCTION
export const getVisitDateWarning = (
  job: Job | undefined,
  visitDate: string,
) => {
  if (!job || !visitDate) return null;

  // NOTE: both are YYYY-MM-DD, so comparing the strings compares the days
  const { contractDetails } = job;
  if (contractDetails && job.source === "connect") {
    const start = toDay(contractDetails.startDate);
    const end = toDay(contractDetails.endDate);

    if (visitDate < start || visitDate > end) {
      return `This visit is outside the contract dates (${start} to ${end})`;
    }
  }

  // A job's due date is the client due date, or the planned one when there is none
  const dueDate = job.clientDueDate ?? job.plannedDueDate;
  if (dueDate && visitDate > toDay(dueDate)) {
    return `This visit is after the due date of the job (${toDay(dueDate)})`;
  }

  return null;
};

export const JOB_VISITS_PER_PAGE = 10;
export const VARIATIONS_PER_PAGE = 10;

export const JOB_VISIT_STATUS_TONES: Record<JobVisitStatus, StatusTone> = {
  planned: "neutral",
  ongoing: "warning",
  completed: "success",
  cancelled: "danger",
  postponed: "warning",
};

// DIVIDER Filters of the job visits table ------------------------------------------
export const JOB_VISIT_FILTER_DEFAULT_VALUES: JobVisitFilters = {
  search: "",
  status: ALL_FILTER,
  scaffoldingRequired: ALL_FILTER,
  plannerBlockStatus: ALL_FILTER,
  outcomeType: ALL_FILTER,
  timeSheetStatus: ALL_FILTER,
  visitDateFrom: undefined,
  visitDateTo: undefined,
};

export const JOB_VISIT_STATUS_FILTER_ITEMS: AppFilterItem<
  JobVisitFilters["status"]
>[] = [
  { itemLabel: "All", itemValue: ALL_FILTER },
  { itemLabel: "Planned", itemValue: "planned" },
  { itemLabel: "Ongoing", itemValue: "ongoing" },
  { itemLabel: "Completed", itemValue: "completed" },
  { itemLabel: "Cancelled", itemValue: "cancelled" },
  { itemLabel: "Postponed", itemValue: "postponed" },
];

export const JOB_VISIT_SCAFFOLDING_FILTER_ITEMS: AppFilterItem<
  JobVisitFilters["scaffoldingRequired"]
>[] = [
  { itemLabel: "All", itemValue: ALL_FILTER },
  { itemLabel: "Requested", itemValue: "true" },
  { itemLabel: "Not requested", itemValue: "false" },
];

export const JOB_VISIT_BLOCK_FILTER_ITEMS: AppFilterItem<
  JobVisitFilters["plannerBlockStatus"]
>[] = [
  { itemLabel: "All", itemValue: ALL_FILTER },
  { itemLabel: "Blocked", itemValue: "blocked" },
  { itemLabel: "Not blocked", itemValue: "unblocked" },
];

// NOTE: the outcomes the leader records, and the two the planner sets
export const JOB_VISIT_OUTCOME_FILTER_ITEMS: AppFilterItem<
  JobVisitFilters["outcomeType"]
>[] = [
  { itemLabel: "All", itemValue: ALL_FILTER },
  ...VISIT_OUTCOME_OPTIONS.map(({ value, label }) => ({
    itemLabel: label,
    itemValue: value,
  })),
  { itemLabel: "Cancelled", itemValue: "cancelled" },
  { itemLabel: "Postponed", itemValue: "postponed" },
];

export const JOB_VISIT_TIME_SHEET_FILTER_ITEMS: AppFilterItem<
  JobVisitFilters["timeSheetStatus"]
>[] = [
  { itemLabel: "All", itemValue: ALL_FILTER },
  { itemLabel: "Waiting for approval", itemValue: "pending" },
  { itemLabel: "Approved", itemValue: "approved" },
];

// The most characters the API takes for an outcome or a reason
export const JOB_VISIT_DESCRIPTION_MAX_LENGTH = 2000;

export const JOB_VISIT_STATUS_REASON_SCHEMA = z.object({
  description: z
    .string()
    .trim()
    .min(1, "Give the reason")
    .max(JOB_VISIT_DESCRIPTION_MAX_LENGTH, "Use at most 2000 characters"),
});

export const VARIATION_STATUS_BADGES: Record<
  JobVisitVariation["status"],
  StatusBadgeItem
> = {
  draft: { label: "Draft", tone: "neutral" },
  submittedInConnect: { label: "Submitted in Connect", tone: "warning" },
  approved: { label: "Approved", tone: "success" },
  rejected: { label: "Rejected", tone: "danger" },
};

export const VARIATION_STEPS = [
  "Raised",
  "Price",
  "PDF",
  "Submitted in Connect",
  "Approved",
  "New visit",
];

// What the planner does next, by the index of the step happening now
export const VARIATION_NEXT_STEP_HINTS: Record<number, string> = {
  1: "Next: add the price of this variation.",
  2: "Next: generate the PDF for the client.",
  3: "Next: send the PDF to the client in Connect, then record it here.",
  4: "Waiting for the client. Record their approval or rejection.",
  5: "Next: say whether the approved work needs a new visit.",
};

// The images that prove the client's decision, uploaded before it is recorded
const VARIATION_PROOFS_SCHEMA = z
  .array(z.instanceof(File))
  .min(1, "Add at least one proof image")
  .max(VARIATION_MAX_IMAGES, `Add at most ${VARIATION_MAX_IMAGES} images`)
  .refine(
    (files) => files.every((file) => VARIATION_IMAGE_TYPES.includes(file.type)),
    "Only JPEG or PNG images can be uploaded",
  );

export const VARIATION_PRICE_SCHEMA = z.object({
  // The price of the whole variation, typed in pounds
  price: z
    .string()
    .trim()
    .refine(isPrice, "Enter pounds above 0, with at most 2 decimals"),
});

export const VARIATION_APPROVE_SCHEMA = z.object({
  proofs: VARIATION_PROOFS_SCHEMA,
});

export const VARIATION_REJECT_SCHEMA = z.object({
  reason: z
    .string()
    .trim()
    .min(1, "Give the reason")
    .max(JOB_VISIT_DESCRIPTION_MAX_LENGTH, "Use at most 2000 characters"),
  proofs: VARIATION_PROOFS_SCHEMA,
});

// The planner corrects a person's times. A time that keeps its saved value is not sent, so one of them must differ.
// FUNCTION
export const getTimeCorrectionSchema = (saved: {
  startTime: string;
  endTime: string;
}) =>
  z
    .object({
      startTime: z.string().min(1, "Enter the start time"),
      endTime: z.string().min(1, "Enter the end time"),
      reason: z
        .string()
        .trim()
        .min(1, "Give the reason")
        .max(JOB_VISIT_DESCRIPTION_MAX_LENGTH, "Use at most 2000 characters"),
    })
    .refine(
      ({ startTime, endTime }) =>
        startTime !== saved.startTime || endTime !== saved.endTime,
      { path: ["startTime"], message: "Change the start or the end time" },
    );

// The planner approves all the time worked, or less with the reason
// FUNCTION
export const getTimeApprovalSchema = (workedMinutes: number) =>
  z
    .object({
      hours: z.string().regex(/^\d+$/, "Enter the hours"),
      minutes: z.string().regex(/^[0-5]?\d$/, "Enter 0 to 59"),
      reason: z
        .string()
        .trim()
        .max(JOB_VISIT_DESCRIPTION_MAX_LENGTH, "Use at most 2000 characters"),
    })
    .superRefine((values, context) => {
      const approvedMinutes = toApprovedMinutes(values);

      if (approvedMinutes > workedMinutes) {
        context.addIssue({
          code: "custom",
          path: ["hours"],
          message: `Cannot be more than ${formatDuration(workedMinutes * 60_000)}`,
        });
      } else if (approvedMinutes < workedMinutes && !values.reason) {
        context.addIssue({
          code: "custom",
          path: ["reason"],
          message: "Give the reason for approving less",
        });
      }
    });

// The words of the dialog that cancels or postpones a visit
export const JOB_VISIT_STATUS_ACTIONS = {
  postponed: {
    title: "Postpone the visit",
    description: "There is no way to plan it again yet.",
    confirmLabel: "Postpone visit",
  },
  cancelled: {
    title: "Cancel the visit",
    description: "This cannot be undone.",
    confirmLabel: "Cancel visit",
  },
} as const;

// NOTE: the server takes a day after the current visit date that is not in the past, compared as UTC days
// FUNCTION
export const getRescheduleMinDate = (visitDate: string) => {
  const dayAfter = new Date(`${toDay(visitDate)}T00:00:00Z`);
  dayAfter.setUTCDate(dayAfter.getUTCDate() + 1);
  const nextDay = toDay(dayAfter.toISOString());
  const today = getUtcToday();

  return nextDay > today ? nextDay : today;
};

export const getRescheduleSchema = (minDate: string) =>
  z.object({
    visitDate: z
      .string()
      .min(1, "Choose the visit date")
      .refine(
        (date) => date >= minDate,
        `Choose ${formatUtcDate(minDate)} or a later day`,
      ),
  });

// The columns of the job visits table
export const JOB_VISIT_COLUMNS: AppTableColumn<JobVisitResponseData>[] = [
  {
    key: "title",
    label: "Visit",
    render: ({ title, code }) => (
      <div className="flex max-w-xs flex-col">
        <span className="truncate font-semibold" title={title}>
          {title}
        </span>
        <span className="text-muted-foreground">{code}</span>
      </div>
    ),
  },
  {
    key: "visitDate",
    label: "Visit date",
    render: ({ visitDate }) => formatUtcDate(visitDate),
  },
  {
    key: "visitNumber",
    label: "Visit no.",
    render: ({ visitNumber }) => `#${visitNumber}`,
  },
  {
    key: "jobVisitType",
    label: "Visit type",
    render: ({ jobVisitType }) => camelToTitleCase(jobVisitType),
  },
  {
    key: "gangDetails",
    label: "Gang",
    render: ({ gangDetails }) => gangDetails?.gangCode ?? EMPTY_VALUE,
  },
  {
    key: "status",
    label: "Status",
    render: ({ status }) => (
      <StatusBadge
        label={camelToTitleCase(status)}
        tone={JOB_VISIT_STATUS_TONES[status]}
      />
    ),
  },
  {
    key: "isOutOfRange",
    label: "Date range",
    render: ({ isOutOfRange }) => (
      <StatusBadge
        label={isOutOfRange ? "Out of range" : "In range"}
        tone={isOutOfRange ? "danger" : "success"}
      />
    ),
  },
  {
    key: "notes",
    label: "Notes",
    render: ({ notes }) => (
      <span className="block max-w-xs truncate" title={notes ?? undefined}>
        {notes ?? EMPTY_VALUE}
      </span>
    ),
  },
];

// NOTE: a gang's visits belong to many jobs, so the job replaces the gang column
export const GANG_VISIT_COLUMNS: AppTableColumn<JobVisitResponseData>[] =
  JOB_VISIT_COLUMNS.map((column) =>
    column.key === "gangDetails"
      ? {
          key: "jobDetails",
          label: "Job",
          render: ({ jobDetails }) =>
            jobDetails ? (
              <span
                className="block max-w-xs truncate"
                title={`${jobDetails.title} · ${jobDetails.address}`}
              >
                {jobDetails.code} · {jobDetails.title}
              </span>
            ) : (
              EMPTY_VALUE
            ),
        }
      : column,
  );

// NOTE: the timesheets and scaffold requests lists cover every job and gang, so they show both
export const TIMESHEET_VISIT_COLUMNS: AppTableColumn<JobVisitResponseData>[] =
  JOB_VISIT_COLUMNS.flatMap((column, index) =>
    column.key === "gangDetails" ? [GANG_VISIT_COLUMNS[index], column] : column,
  );

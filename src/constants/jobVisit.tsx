// IMPORTS
import { z } from "zod";

import StatusBadge from "@/components/common/StatusBadge";
import { NO_REFERENCE_LABEL } from "@/constants/job";
import { EMPTY_VALUE } from "@/constants/ui";
import type { Job } from "@/response-types/jobResponseType";
import type {
  JobVisitResponseData,
  JobVisitStatus,
} from "@/response-types/jobVisitResponseType";
import type { AppTableColumn, StatusTone } from "@/types/ui";
import { toInputDate } from "@/utils/date";
import { camelToTitleCase, formatUtcDate } from "@/utils/format";
import type { JobVisitValues } from "@/types/planner";

// CONSTANTS
export const JOB_VISIT_FORM_DEFAULT_VALUES: JobVisitValues = {
  visitDate: "",
  notes: "",
};

// NOTE: a visit cannot be planned for a day that has passed. A visit being edited may keep its own date, so its notes can still change.
export const getJobVisitSchema = (currentDate?: string) =>
  z.object({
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

export const JOB_VISIT_STATUS_TONES: Record<JobVisitStatus, StatusTone> = {
  planned: "neutral",
  completed: "success",
  cancelled: "danger",
};

// The columns of the job visits table
export const JOB_VISIT_COLUMNS: AppTableColumn<JobVisitResponseData>[] = [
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
                title={jobDetails.address}
              >
                {jobDetails.connectReference ?? NO_REFERENCE_LABEL} ·{" "}
                {jobDetails.address}
              </span>
            ) : (
              EMPTY_VALUE
            ),
        }
      : column,
  );

// IMPORTS
import { z } from "zod";

import StatusBadge from "@/components/common/StatusBadge";
import { EMPTY_VALUE } from "@/constants/ui";
import type { Job } from "@/response-types/jobResponseType";
import type {
  JobVisitResponseData,
  JobVisitStatus,
} from "@/response-types/jobVisitResponseType";
import type { AppTableColumn, StatusTone } from "@/types/ui";
import { camelToTitleCase, formatUtcDate } from "@/utils/format";
import type { JobVisitValues } from "@/types/planner";

// CONSTANTS
export const JOB_VISIT_FORM_DEFAULT_VALUES: JobVisitValues = {
  visitDate: "",
  notes: "",
};

// HELPER FUNCTIONS
// The API returns date-times; the date inputs and the checks use the day
const toDay = (date: string) => date.slice(0, 10);

// NOTE: the API checks the same rules, so the form only saves the planner a failed request. Without the job (still loading) only the API checks them.
export const getJobVisitSchema = (job?: Job) => {
  const contractDetails = job?.contractDetails;
  // A job's due date is the client due date, or the planned one when there is none
  const dueDateValue = job ? (job.clientDueDate ?? job.plannedDueDate) : null;
  const dueDate = dueDateValue ? toDay(dueDateValue) : null;

  return z
    .object({
      visitDate: z.string().min(1, "Choose the visit date"),
      notes: z
        .string()
        .trim()
        .transform((notes) => notes || undefined),
    })
    .superRefine(({ visitDate }, context) => {
      // NOTE: both are YYYY-MM-DD, so comparing the strings compares the days
      if (contractDetails && job?.source === "connect") {
        const start = toDay(contractDetails.startDate);
        const end = toDay(contractDetails.endDate);

        if (visitDate < start || visitDate > end) {
          context.addIssue({
            code: "custom",
            path: ["visitDate"],
            message: `The visit date must be within the contract dates (${start} to ${end})`,
          });
          return;
        }
      }

      if (dueDate && visitDate > dueDate) {
        context.addIssue({
          code: "custom",
          path: ["visitDate"],
          message: `The visit date cannot be after the due date of the job (${dueDate})`,
        });
      }
    });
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
    key: "notes",
    label: "Notes",
    render: ({ notes }) => (
      <span className="block max-w-xs truncate" title={notes ?? undefined}>
        {notes ?? EMPTY_VALUE}
      </span>
    ),
  },
];

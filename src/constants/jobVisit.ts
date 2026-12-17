// IMPORTS
import { z } from "zod";

import type { Job } from "@/response-types/jobResponseType";
import type { JobVisitValues } from "@/types/planner";

// CONSTANTS
export const JOB_VISIT_FORM_DEFAULT_VALUES: JobVisitValues = {
  visitDate: "",
  notes: "",
};

// HELPER FUNCTIONS
// The API returns date-times; the date inputs and the checks use the day
const toDay = (date: string) => date.slice(0, 10);

// NOTE: the API checks the same rules, so the form only saves the planner a failed request
export const getJobVisitSchema = (job: Job) => {
  const { contractDetails } = job;
  // A job's due date is the client due date, or the planned one when there is none
  const dueDateValue = job.clientDueDate ?? job.plannedDueDate;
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
      if (contractDetails && job.source === "connect") {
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

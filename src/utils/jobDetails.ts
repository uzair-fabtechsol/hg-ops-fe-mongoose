// IMPORTS
import { NO_REFERENCE_LABEL } from "@/constants/job";
import { EMPTY_VALUE } from "@/constants/ui";
import type {
  Job,
  JobChangeHistory,
  JobContract,
} from "@/response-types/jobResponseType";
import type { TimelineItem } from "@/types/ui";
import {
  camelToTitleCase,
  formatDate,
  formatExactMoney,
  formatUtcDate,
  penceToPounds,
} from "@/utils/format";

// What the job details page shows

// HELPER FUNCTIONS
const toDay = (date: string | null) =>
  date ? formatUtcDate(date) : EMPTY_VALUE;

// FUNCTION
export const getJobItems = (job: Job) => [
  { label: "Job type", value: camelToTitleCase(job.jobType) },
  { label: "Source", value: camelToTitleCase(job.source) },
  {
    label: "Connect reference",
    value: job.connectReference ?? NO_REFERENCE_LABEL,
  },
  { label: "Address", value: job.address },
  {
    label: "Gang",
    value: job.jobAssignmentDetails?.gangDetails?.gangCode ?? EMPTY_VALUE,
  },
  { label: "Client due date", value: toDay(job.clientDueDate) },
  { label: "Planned due date", value: toDay(job.plannedDueDate) },
  {
    label: "Fixed price",
    value:
      job.fixedPriceInPence === null
        ? EMPTY_VALUE
        : formatExactMoney(penceToPounds(job.fixedPriceInPence)),
  },
  { label: "Created", value: formatDate(job.createdAt) },
  { label: "Updated", value: formatDate(job.updatedAt) },
];

// FUNCTION
export const getContractItems = (contract: JobContract) => [
  { label: "Reference", value: contract.reference },
  { label: "Description", value: contract.description },
  { label: "Start date", value: formatUtcDate(contract.startDate) },
  { label: "End date", value: formatUtcDate(contract.endDate) },
  { label: "Status", value: camelToTitleCase(contract.status) },
];

// FUNCTION
// One recorded change as a timeline event: what changed, why and who saved it
export const toTimelineItem = ({
  action,
  changes,
  reason,
  createdAt,
  changedByUserDetails,
}: JobChangeHistory): TimelineItem => ({
  title: `Job ${action}`,
  description: [
    ...changes.map(
      ({ field, fromValue, toValue }) =>
        `${camelToTitleCase(field)}: ${fromValue ?? EMPTY_VALUE} to ${toValue ?? EMPTY_VALUE}`,
    ),
    reason,
    `Saved by ${changedByUserDetails?.fullName ?? "a deleted user"} on ${formatDate(createdAt)}`,
  ]
    .filter(Boolean)
    .join(" · "),
});

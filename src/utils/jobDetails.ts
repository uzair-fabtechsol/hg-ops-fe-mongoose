// IMPORTS
import { NO_REFERENCE_LABEL } from "@/constants/job";
import { EMPTY_VALUE } from "@/constants/ui";
import type {
  Job,
  JobAssignment,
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
  { label: "Job code", value: job.code },
  { label: "Job type", value: camelToTitleCase(job.jobType) },
  { label: "Source", value: camelToTitleCase(job.source) },
  {
    label: "Connect reference",
    value: job.connectReference ?? NO_REFERENCE_LABEL,
  },
  { label: "Address", value: job.address },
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
  { label: "Code", value: contract.code },
  { label: "Title", value: contract.title },
  { label: "Reference", value: contract.reference },
  { label: "Description", value: contract.description },
  { label: "Start date", value: formatUtcDate(contract.startDate) },
  { label: "End date", value: formatUtcDate(contract.endDate) },
  { label: "Status", value: camelToTitleCase(contract.status) },
];

// FUNCTION
// NOTE: the API sends a null gang when the assigned gang no longer exists
export const getAssignmentItems = ({ gangDetails }: JobAssignment) =>
  gangDetails
    ? [
        { label: "Gang code", value: gangDetails.gangCode },
        { label: "Trade", value: camelToTitleCase(gangDetails.type) },
        { label: "Status", value: camelToTitleCase(gangDetails.status) },
      ]
    : [{ label: "Gang", value: "No longer exists" }];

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

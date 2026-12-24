// IMPORTS
import StatusBadge from "@/components/common/StatusBadge";
import { NO_REFERENCE_LABEL } from "@/constants/job";
import { EMPTY_VALUE } from "@/constants/ui";
import type { Job, JobStatus } from "@/response-types/jobResponseType";
import type { AppTableColumn, StatusTone } from "@/types/ui";
import { camelToTitleCase, formatUtcDate } from "@/utils/format";

// CONSTANTS
export const JOBS_PER_PAGE = 10;

export const JOB_STATUS_TONES: Record<JobStatus, StatusTone> = {
  new: "warning",
  allocated: "neutral",
  inProgress: "neutral",
  completed: "success",
};

// The columns of the jobs table, without its actions
export const JOB_COLUMNS: AppTableColumn<Job>[] = [
  {
    key: "title",
    label: "Job",
    render: ({ title, code }) => (
      <div className="flex flex-col">
        <span className="font-semibold">{title}</span>
        <span className="text-muted-foreground">{code}</span>
      </div>
    ),
  },
  {
    key: "connectReference",
    label: "Reference",
    render: ({ connectReference }) => (
      <span>{connectReference ?? NO_REFERENCE_LABEL}</span>
    ),
  },
  {
    key: "jobType",
    label: "Type",
    render: ({ jobType }) => camelToTitleCase(jobType),
  },
  {
    key: "source",
    label: "Source",
    render: ({ source }) => camelToTitleCase(source),
  },
  {
    key: "companyDetails",
    label: "Company",
    render: ({ companyDetails }) =>
      companyDetails?.registeredBusinessName ?? EMPTY_VALUE,
  },
  {
    key: "clientDetails",
    label: "Client",
    render: ({ clientDetails }) => clientDetails?.fullName ?? EMPTY_VALUE,
  },
  { key: "address", label: "Address" },
  {
    key: "priorityRuleDetails",
    label: "Priority",
    render: ({ priorityRuleDetails }) =>
      priorityRuleDetails?.title ?? EMPTY_VALUE,
  },
  {
    key: "clientDueDate",
    label: "Due date",
    render: ({ clientDueDate }) =>
      clientDueDate ? formatUtcDate(clientDueDate) : EMPTY_VALUE,
  },
  {
    key: "status",
    label: "Status",
    render: ({ status }) => (
      <StatusBadge
        label={camelToTitleCase(status)}
        tone={JOB_STATUS_TONES[status]}
      />
    ),
  },
];

// IMPORTS
import { Briefcase } from "lucide-react";

import AppLoader from "@/components/common/AppLoader";
import SectionCard from "@/components/common/SectionCard";
import StatusBadge from "@/components/common/StatusBadge";
import { NO_REFERENCE_LABEL } from "@/constants/job";
import { JOB_STATUS_TONES } from "@/constants/jobColumns";
import { EMPTY_VALUE } from "@/constants/ui";
import { useGetJobDetails } from "@/hooks/useJobHook";
import type { OperativeJobInfoProps } from "@/types/operative";
import { camelToTitleCase, formatUtcDate } from "@/utils/format";

// The basic details of a job: address, reference, type, client, priority and due date
// CMP
const OperativeJobInfo = ({ jobId }: OperativeJobInfoProps) => {
  // VARS
  const { data, isPending } = useGetJobDetails(jobId);
  const job = data?.data.job;
  const dueDate = job?.clientDueDate ?? job?.plannedDueDate;
  const fields = job && [
    { label: "Title", value: job.title },
    { label: "Job code", value: job.code },
    { label: "Address", value: job.address },
    { label: "Reference", value: job.connectReference ?? NO_REFERENCE_LABEL },
    { label: "Job type", value: camelToTitleCase(job.jobType) },
    { label: "Client", value: job.clientDetails?.fullName ?? EMPTY_VALUE },
    { label: "Priority", value: job.priorityRuleDetails?.title ?? EMPTY_VALUE },
    {
      label: "Due date",
      value: dueDate ? formatUtcDate(dueDate) : EMPTY_VALUE,
    },
  ];

  // FUNCTIONS

  // JSX
  return (
    <SectionCard
      title="Job information"
      icon={Briefcase}
      action={
        job && (
          <StatusBadge
            label={camelToTitleCase(job.status)}
            tone={JOB_STATUS_TONES[job.status]}
          />
        )
      }
    >
      {isPending && <AppLoader />}
      {fields && (
        <dl className="grid grid-cols-2 gap-x-6 gap-y-4 lg:grid-cols-3">
          {fields.map(({ label, value }) => (
            <div key={label} className="min-w-0">
              <dt className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                {label}
              </dt>
              <dd className="font-medium wrap-break-word">{value}</dd>
            </div>
          ))}
        </dl>
      )}
    </SectionCard>
  );
};

export default OperativeJobInfo;

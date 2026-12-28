// IMPORTS
import { Briefcase, MapPin } from "lucide-react";

import AppIcon from "@/components/common/AppIcon";
import AppLoader from "@/components/common/AppLoader";
import SectionCard from "@/components/common/SectionCard";
import StatusBadge from "@/components/common/StatusBadge";
import { JOB_STATUS_TONES } from "@/constants/jobColumns";
import { OPERATIVE_JOB_STATUS_LABELS } from "@/constants/operativeJob";
import { EMPTY_VALUE } from "@/constants/ui";
import { useGetJobDetails } from "@/hooks/useJobHook";
import type { OperativeJobInfoProps } from "@/types/operative";
import { formatUtcDate } from "@/utils/format";

// What the gang needs to know about the job: what, where, for whom and by when
// CMP
const OperativeJobInfo = ({ jobId }: OperativeJobInfoProps) => {
  // VARS
  const { data, isPending } = useGetJobDetails(jobId);
  const job = data?.data.job;
  const dueDate = job?.clientDueDate ?? job?.plannedDueDate;
  const fields = job && [
    { label: "Client", value: job.clientDetails?.fullName ?? EMPTY_VALUE },
    {
      label: "Finish by",
      value: dueDate ? formatUtcDate(dueDate) : EMPTY_VALUE,
    },
    { label: "Job code", value: job.code },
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
            label={OPERATIVE_JOB_STATUS_LABELS[job.status]}
            tone={JOB_STATUS_TONES[job.status]}
          />
        )
      }
    >
      {isPending && <AppLoader />}
      {job && fields && (
        <div className="flex flex-col gap-4">
          <h3 className="text-lg font-bold wrap-break-word">{job.title}</h3>

          <p className="flex items-start gap-2 text-base font-medium">
            <AppIcon icon={MapPin} className="mt-1 shrink-0" />
            {job.address}
          </p>

          <dl className="grid grid-cols-1 gap-3 border-t pt-3 sm:grid-cols-3">
            {fields.map(({ label, value }) => (
              <div key={label} className="min-w-0">
                <dt className="text-sm text-muted-foreground">{label}</dt>
                <dd className="font-medium wrap-break-word">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}
    </SectionCard>
  );
};

export default OperativeJobInfo;

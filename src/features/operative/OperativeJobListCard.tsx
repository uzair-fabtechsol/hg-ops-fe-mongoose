// IMPORTS
import { ChevronRight, MapPin } from "lucide-react";
import { useNavigate } from "react-router";

import AppButton from "@/components/common/AppButton";
import AppIcon from "@/components/common/AppIcon";
import StatusBadge from "@/components/common/StatusBadge";
import { JOB_STATUS_TONES } from "@/constants/jobColumns";
import { OPERATIVE_JOB_STATUS_LABELS } from "@/constants/operativeJob";
import { EMPTY_VALUE } from "@/constants/ui";
import type { OperativeJobListCardProps } from "@/types/operative";
import { formatUtcDate } from "@/utils/format";

// One job of the list, with only what the gang needs to find it: what, where, for whom and by when
// CMP
const OperativeJobListCard = ({ job }: OperativeJobListCardProps) => {
  // VARS
  const { _id, code, title, address, clientDetails, clientDueDate, status } =
    job;
  const navigate = useNavigate();
  const fields = [
    { label: "Client", value: clientDetails?.fullName ?? EMPTY_VALUE },
    {
      label: "Finish by",
      value: clientDueDate ? formatUtcDate(clientDueDate) : EMPTY_VALUE,
    },
    { label: "Job code", value: code },
  ];

  // FUNCTIONS
  const handleOpen = () => navigate(`/operative/jobs/${_id}`);

  // JSX
  return (
    <div className="flex flex-col gap-4 rounded-sm border bg-card p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <h3 className="min-w-0 text-lg font-bold wrap-break-word">{title}</h3>
        <StatusBadge
          label={OPERATIVE_JOB_STATUS_LABELS[status]}
          tone={JOB_STATUS_TONES[status]}
        />
      </div>

      <p className="flex items-start gap-2 text-base font-medium">
        <AppIcon icon={MapPin} className="mt-1 shrink-0" />
        {address}
      </p>

      <dl className="grid grid-cols-1 gap-3 border-t pt-3 sm:grid-cols-3">
        {fields.map(({ label, value }) => (
          <div key={label} className="min-w-0">
            <dt className="text-sm text-muted-foreground">{label}</dt>
            <dd className="font-medium wrap-break-word">{value}</dd>
          </div>
        ))}
      </dl>

      <AppButton
        fullWidth
        rightIcon={<AppIcon icon={ChevronRight} inheritColor />}
        onClick={handleOpen}
      >
        Open job
      </AppButton>
    </div>
  );
};

export default OperativeJobListCard;

// IMPORTS
import { Calendar, Flag, MapPin } from "lucide-react";

import AppIcon from "@/components/common/AppIcon";
import StatusBadge from "@/components/common/StatusBadge";
import { JOB_STATUS_TONES } from "@/constants/jobColumns";
import { NO_REFERENCE_LABEL } from "@/constants/job";
import { EMPTY_VALUE } from "@/constants/ui";
import type { OperativeJobListCardProps } from "@/types/operative";
import { camelToTitleCase, formatUtcDate } from "@/utils/format";

import OperativeJobActionsMenu from "./OperativeJobActionsMenu";

// One job of the list: reference, address, client, priority, due date and status
// CMP
const OperativeJobListCard = ({ job }: OperativeJobListCardProps) => {
  // VARS
  const {
    connectReference,
    address,
    clientDetails,
    companyDetails,
    priorityRuleDetails,
    clientDueDate,
    status,
  } = job;

  // FUNCTIONS

  // JSX
  return (
    <div className="flex items-start justify-between gap-4 rounded-lg border bg-card p-4">
      <div className="flex min-w-0 flex-col gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-base font-semibold">
            {connectReference ?? NO_REFERENCE_LABEL}
          </span>
          <StatusBadge
            label={camelToTitleCase(status)}
            tone={JOB_STATUS_TONES[status]}
          />
        </div>

        <p className="flex items-start gap-2">
          <AppIcon icon={MapPin} />
          {address}
        </p>

        <p className="text-muted-foreground">
          {clientDetails?.fullName ?? EMPTY_VALUE} ·{" "}
          {companyDetails?.registeredBusinessName ?? EMPTY_VALUE}
        </p>

        <div className="flex flex-wrap gap-x-5 gap-y-1 text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <AppIcon icon={Flag} />
            {priorityRuleDetails?.title ?? EMPTY_VALUE}
          </span>
          <span className="flex items-center gap-1.5">
            <AppIcon icon={Calendar} />
            Due {clientDueDate ? formatUtcDate(clientDueDate) : EMPTY_VALUE}
          </span>
        </div>
      </div>

      <OperativeJobActionsMenu job={job} />
    </div>
  );
};

export default OperativeJobListCard;

// IMPORTS
import { Calendar, Flag, MapPin } from "lucide-react";

import AppIcon from "@/components/common/AppIcon";
import StatusBadge from "@/components/common/StatusBadge";
import { NO_REFERENCE_LABEL } from "@/constants/job";
import { JOB_STATUS_TONES } from "@/constants/jobColumns";
import { EMPTY_VALUE } from "@/constants/ui";
import type { OperativeJobListCardProps } from "@/types/operative";
import { camelToTitleCase, formatUtcDate } from "@/utils/format";

import OperativeJobActionsMenu from "./OperativeJobActionsMenu";

// One job of the list: title, code, reference, address, client, priority, due date and status.
// The "today" layout is a formal record: an accent edge, the position and labelled fields.
// CMP
const OperativeJobListCard = ({
  job,
  variant = "default",
  number,
}: OperativeJobListCardProps) => {
  // VARS
  const {
    code,
    title,
    connectReference,
    address,
    clientDetails,
    companyDetails,
    priorityRuleDetails,
    clientDueDate,
    status,
  } = job;
  const reference = connectReference ?? NO_REFERENCE_LABEL;
  const client = clientDetails?.fullName ?? EMPTY_VALUE;
  const company = companyDetails?.registeredBusinessName ?? EMPTY_VALUE;
  const priority = priorityRuleDetails?.title ?? EMPTY_VALUE;
  const dueDate = clientDueDate ? formatUtcDate(clientDueDate) : EMPTY_VALUE;
  const statusBadge = (
    <StatusBadge
      label={camelToTitleCase(status)}
      tone={JOB_STATUS_TONES[status]}
    />
  );

  // FUNCTIONS

  // JSX
  if (variant === "today") {
    const fields = [
      { label: "Client", value: client },
      { label: "Company", value: company },
      { label: "Priority", value: priority },
      { label: "Due date", value: dueDate },
    ];

    return (
      <div className="flex items-stretch gap-4 rounded-sm border border-l-4 border-l-primary bg-card p-4">
        {number !== undefined && (
          <span className="text-2xl font-bold text-primary tabular-nums">
            {String(number).padStart(2, "0")}
          </span>
        )}

        <div className="flex min-w-0 flex-1 flex-col gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-lg font-bold">{title}</span>
            {statusBadge}
          </div>

          <p className="text-muted-foreground">
            {code} · {reference}
          </p>

          <p className="font-medium">{address}</p>

          <dl className="grid grid-cols-2 gap-x-6 gap-y-2 border-t pt-3 lg:grid-cols-4">
            {fields.map(({ label, value }) => (
              <div key={label} className="min-w-0">
                <dt className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  {label}
                </dt>
                <dd className="truncate font-medium">{value}</dd>
              </div>
            ))}
          </dl>
        </div>

        <OperativeJobActionsMenu job={job} />
      </div>
    );
  }

  return (
    <div className="flex items-start justify-between gap-4 rounded-lg border bg-card p-4">
      <div className="flex min-w-0 flex-col gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-base font-semibold">{title}</span>
          {statusBadge}
        </div>

        <p className="text-muted-foreground">
          {code} · {reference}
        </p>

        <p className="flex items-start gap-2">
          <AppIcon icon={MapPin} />
          {address}
        </p>

        <p className="text-muted-foreground">
          {client} · {company}
        </p>

        <div className="flex flex-wrap gap-x-5 gap-y-1 text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <AppIcon icon={Flag} />
            {priority}
          </span>
          <span className="flex items-center gap-1.5">
            <AppIcon icon={Calendar} />
            Due {dueDate}
          </span>
        </div>
      </div>

      <OperativeJobActionsMenu job={job} />
    </div>
  );
};

export default OperativeJobListCard;

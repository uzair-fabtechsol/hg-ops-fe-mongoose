// IMPORTS
import { Eye } from "lucide-react";
import { useNavigate } from "react-router";

import AppDropDownMenu from "@/components/common/AppDropDownMenu";
import StatusBadge from "@/components/common/StatusBadge";
import { JOB_VISIT_STATUS_TONES } from "@/constants/jobVisit";
import { EMPTY_VALUE } from "@/constants/ui";
import type { OperativeJobVisitCardProps } from "@/types/operative";
import { camelToTitleCase, formatUtcDate } from "@/utils/format";

// One visit of a job: title, code, number, date, status and notes, with a View action
// CMP
const OperativeJobVisitCard = ({
  visit,
  jobId,
}: OperativeJobVisitCardProps) => {
  // VARS
  const { _id, code, title, visitNumber, visitDate } = visit;
  const { status, isOutOfRange, notes } = visit;
  const navigate = useNavigate();
  const fields = [
    { label: "Visit date", value: formatUtcDate(visitDate) },
    { label: "Visit type", value: camelToTitleCase(visit.jobVisitType) },
    { label: "Gang", value: visit.gangDetails?.gangCode ?? EMPTY_VALUE },
    { label: "Notes", value: notes ?? EMPTY_VALUE },
  ];

  // FUNCTIONS
  const handleView = () => navigate(`/operative/jobs/${jobId}/visits/${_id}`);

  // JSX
  return (
    <div className="flex items-stretch gap-4 rounded-sm border border-l-4 border-l-primary bg-card p-4">
      <div className="flex min-w-0 flex-1 flex-col gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-lg font-bold">{title}</span>
          <StatusBadge
            label={camelToTitleCase(status)}
            tone={JOB_VISIT_STATUS_TONES[status]}
          />
          {isOutOfRange && <StatusBadge label="Out of range" tone="danger" />}
        </div>

        <p className="text-muted-foreground">
          {code} · Visit #{visitNumber}
        </p>

        <dl className="grid grid-cols-2 gap-x-6 gap-y-2 border-t pt-3 lg:grid-cols-3">
          {fields.map(({ label, value }) => (
            <div key={label} className="min-w-0">
              <dt className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                {label}
              </dt>
              <dd className="truncate font-medium" title={value}>
                {value}
              </dd>
            </div>
          ))}
        </dl>
      </div>

      <AppDropDownMenu
        items={[{ label: "View", icon: Eye, onSelect: handleView }]}
        label={`Actions for ${title}`}
      />
    </div>
  );
};

export default OperativeJobVisitCard;

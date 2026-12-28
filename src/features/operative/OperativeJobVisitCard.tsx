// IMPORTS
import { ChevronRight } from "lucide-react";
import { useNavigate } from "react-router";

import AppButton from "@/components/common/AppButton";
import AppIcon from "@/components/common/AppIcon";
import StatusBadge from "@/components/common/StatusBadge";
import { JOB_VISIT_STATUS_TONES } from "@/constants/jobVisit";
import { OPERATIVE_VISIT_HIGHLIGHTS } from "@/constants/operativeJob";
import type { OperativeJobVisitCardProps } from "@/types/operative";
import { camelToTitleCase, formatUtcDate } from "@/utils/format";

// One visit of a job: what it is, when it is, how far it is, and a button that opens it
// CMP
const OperativeJobVisitCard = ({
  visit,
  jobId,
  highlight,
}: OperativeJobVisitCardProps) => {
  // VARS
  const { _id, code, title, visitNumber, visitDate } = visit;
  const { status, isOutOfRange, notes } = visit;
  const navigate = useNavigate();
  const highlighted = highlight && OPERATIVE_VISIT_HIGHLIGHTS[highlight];
  const fields = [
    { label: "Visit date", value: formatUtcDate(visitDate) },
    { label: "Visit number", value: `#${visitNumber}` },
    { label: "Visit code", value: code },
  ];

  // FUNCTIONS
  const handleView = () => navigate(`/operative/jobs/${jobId}/visits/${_id}`);

  // JSX
  return (
    <div
      className={`flex flex-col gap-4 rounded-sm p-4 ${highlighted?.cardClass ?? "border bg-card"}`}
    >
      {highlighted && (
        <p
          className={`flex items-center gap-2 text-sm font-bold tracking-wide uppercase ${highlighted.labelClass}`}
        >
          <AppIcon icon={highlighted.icon} inheritColor />
          {highlighted.label}
        </p>
      )}

      <div className="flex flex-wrap items-start justify-between gap-3">
        <h3 className="min-w-0 text-lg font-bold wrap-break-word">{title}</h3>
        <div className="flex flex-wrap gap-2">
          <StatusBadge
            label={camelToTitleCase(status)}
            tone={JOB_VISIT_STATUS_TONES[status]}
          />
          {isOutOfRange && <StatusBadge label="Out of range" tone="danger" />}
        </div>
      </div>

      <dl className="grid grid-cols-1 gap-3 border-t pt-3 sm:grid-cols-3">
        {fields.map(({ label, value }) => (
          <div key={label} className="min-w-0">
            <dt className="text-sm text-muted-foreground">{label}</dt>
            <dd className="font-medium wrap-break-word">{value}</dd>
          </div>
        ))}
      </dl>

      {notes && (
        <p className="wrap-break-word">
          <span className="text-muted-foreground">Notes: </span>
          {notes}
        </p>
      )}

      <AppButton
        fullWidth
        variant={highlighted ? "default" : "outline"}
        rightIcon={<AppIcon icon={ChevronRight} inheritColor />}
        onClick={handleView}
      >
        Open visit
      </AppButton>
    </div>
  );
};

export default OperativeJobVisitCard;

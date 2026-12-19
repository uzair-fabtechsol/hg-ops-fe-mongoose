// IMPORTS
import { CalendarDays } from "lucide-react";

import AppLoader from "@/components/common/AppLoader";
import PageFlexCol from "@/components/common/PageFlexCol";
import PageHeader from "@/components/common/PageHeader";
import SectionCard from "@/components/common/SectionCard";
import StatusBadge from "@/components/common/StatusBadge";
import { JOB_VISIT_STATUS_TONES } from "@/constants/jobVisit";
import { EMPTY_VALUE } from "@/constants/ui";
import { useGetJobVisitDetails } from "@/hooks/useJobVisitHook";
import type { OperativeJobVisitDetailProps } from "@/types/operative";
import { camelToTitleCase, formatDate, formatUtcDate } from "@/utils/format";

// One visit read from the API: its status, date, gang, job, notes and outcome
// CMP
const OperativeJobVisitDetail = ({ visitId }: OperativeJobVisitDetailProps) => {
  // VARS
  const { data, isPending } = useGetJobVisitDetails(visitId);
  const visit = data?.data.jobVisit;
  const fields = visit && [
    { label: "Visit date", value: formatUtcDate(visit.visitDate) },
    { label: "Gang", value: visit.gangDetails?.gangCode ?? EMPTY_VALUE },
    { label: "Job address", value: visit.jobDetails?.address ?? EMPTY_VALUE },
    {
      label: "Job reference",
      value: visit.jobDetails?.connectReference ?? EMPTY_VALUE,
    },
    { label: "Notes", value: visit.notes ?? EMPTY_VALUE },
    { label: "Outcome", value: visit.outcome ?? EMPTY_VALUE },
    { label: "SOR lines recorded", value: String(visit.sorLines.length) },
    { label: "Created", value: formatDate(visit.createdAt) },
    { label: "Last updated", value: formatDate(visit.updatedAt) },
  ];

  // FUNCTIONS

  // JSX
  return (
    <PageFlexCol backButton>
      <PageHeader
        pageHeading={visit ? `Visit #${visit.visitNumber}` : "Job visit"}
        pageDescription={visit?.jobDetails?.address ?? "Visit details"}
        pageHeaderRightSection={
          visit && (
            <div className="flex gap-2">
              <StatusBadge
                label={camelToTitleCase(visit.status)}
                tone={JOB_VISIT_STATUS_TONES[visit.status]}
              />
              {visit.isOutOfRange && (
                <StatusBadge label="Out of range" tone="danger" />
              )}
            </div>
          )
        }
      />

      <SectionCard title="Visit information" icon={CalendarDays}>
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
    </PageFlexCol>
  );
};

export default OperativeJobVisitDetail;

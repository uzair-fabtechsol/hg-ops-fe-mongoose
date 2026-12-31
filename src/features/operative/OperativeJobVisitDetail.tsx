// IMPORTS
import {
  CalendarDays,
  CircleCheck,
  Construction,
  FilePlus2,
} from "lucide-react";
import { useState } from "react";

import AppButton from "@/components/common/AppButton";
import AppIcon from "@/components/common/AppIcon";
import AppLoader from "@/components/common/AppLoader";
import ConfirmDialog from "@/components/common/ConfirmDialog";
import SectionCard from "@/components/common/SectionCard";
import StatusBadge from "@/components/common/StatusBadge";
import VisitReportButton from "@/components/common/VisitReportButton";
import VisitVariationCard from "@/components/common/VisitVariationCard";
import { JOB_VISIT_STATUS_TONES } from "@/constants/jobVisit";
import { EMPTY_VALUE } from "@/constants/ui";
import { useGetMe } from "@/hooks/useAuthHook";
import {
  useGetJobVisitDetails,
  useRequestJobVisitScaffolding,
} from "@/hooks/useJobVisitHook";
import type { OperativeJobVisitDetailProps } from "@/types/operative";
import { getApiErrorMessage } from "@/utils/apiError";
import {
  camelToTitleCase,
  formatDate,
  formatDateTime,
  formatUtcDate,
} from "@/utils/format";
import { getOutcomeLabel } from "@/utils/jobVisitDetails";
import {
  getVisitMissingStep,
  isVisitBlocked,
  isVisitOpen,
} from "@/utils/visitTimer";

import CompleteVisitDialog from "./CompleteVisitDialog";
import SaveVisitReportButton from "./SaveVisitReportButton";
import VariationDialog from "./VariationDialog";

// One visit read from the API: its status, date, gang, job, notes and outcome
// CMP
const OperativeJobVisitDetail = ({ visitId }: OperativeJobVisitDetailProps) => {
  // VARS
  const { data, isPending } = useGetJobVisitDetails(visitId);
  const visit = data?.data.jobVisit;
  const me = useGetMe().data?.data;
  const [isCompleting, setIsCompleting] = useState(false);
  const [isRequestingScaffolding, setIsRequestingScaffolding] = useState(false);
  const scaffolding = useRequestJobVisitScaffolding();
  const [isSubmittingVariation, setIsSubmittingVariation] = useState(false);
  // NOTE: the server takes one request per visit, from the leader, while it is planned or ongoing. It needs no timer or arrival
  const canShowRequestScaffolding =
    Boolean(me?.isGangLeader) &&
    isVisitOpen(visit) &&
    !visit?.scaffoldingRequired;
  // NOTE: the server takes one variation per visit, from the leader, while it is planned or ongoing. It needs no timer or arrival
  const canShowSubmitVariation =
    Boolean(me?.isGangLeader) &&
    isVisitOpen(visit) &&
    !visit?.variation.required;
  // NOTE: the server completes a visit only for the leader, while it is ongoing and every required step is done
  const canShowComplete =
    Boolean(me?.isGangLeader) && visit?.status === "ongoing";
  // NOTE: the report of a completed visit can be saved later, by the leader only
  const canShowSaveReport =
    Boolean(me?.isGangLeader) &&
    visit?.status === "completed" &&
    !visit.isPdfGenerated;
  const missingStep =
    visit && canShowComplete ? getVisitMissingStep(visit, "completion") : null;
  const fields = visit && [
    { label: "Title", value: visit.title },
    { label: "Visit code", value: visit.code },
    { label: "Visit number", value: `#${visit.visitNumber}` },
    { label: "Visit date", value: formatUtcDate(visit.visitDate) },
    { label: "Visit type", value: camelToTitleCase(visit.jobVisitType) },
    { label: "Gang", value: visit.gangDetails?.gangCode ?? EMPTY_VALUE },
    { label: "Job title", value: visit.jobDetails?.title ?? EMPTY_VALUE },
    { label: "Job code", value: visit.jobDetails?.code ?? EMPTY_VALUE },
    { label: "Job address", value: visit.jobDetails?.address ?? EMPTY_VALUE },
    {
      label: "Job reference",
      value: visit.jobDetails?.connectReference ?? EMPTY_VALUE,
    },
    {
      label: "Arrived at field",
      value: visit.arrivedAtFieldAt
        ? formatDateTime(visit.arrivedAtFieldAt)
        : EMPTY_VALUE,
    },
    { label: "Notes", value: visit.notes ?? EMPTY_VALUE },
    { label: "Outcome", value: getOutcomeLabel(visit.outcome) },
    { label: "Created", value: formatDate(visit.createdAt) },
    { label: "Last updated", value: formatDate(visit.updatedAt) },
  ];

  // FUNCTIONS
  // Also forgets the last error, so the dialog opens clean next time
  const handleCloseScaffolding = () => {
    setIsRequestingScaffolding(false);
    scaffolding.reset();
  };

  const handleRequestScaffolding = () =>
    scaffolding.mutate(visitId, { onSuccess: handleCloseScaffolding });

  // JSX
  return (
    <>
      <SectionCard
        title="Visit information"
        icon={CalendarDays}
        action={
          visit && (
            <div className="flex flex-wrap justify-end gap-2">
              <StatusBadge
                label={camelToTitleCase(visit.status)}
                tone={JOB_VISIT_STATUS_TONES[visit.status]}
              />
              {isVisitBlocked(visit) && (
                <StatusBadge label="Blocked" tone="danger" />
              )}
              {visit.isOutOfRange && (
                <StatusBadge label="Out of range" tone="danger" />
              )}
              {visit.scaffoldingRequired && (
                <StatusBadge label="Scaffolding requested" tone="warning" />
              )}
              {visit.isPdfGenerated && <VisitReportButton visitId={visitId} />}
              {canShowSaveReport && <SaveVisitReportButton visitId={visitId} />}
              {canShowRequestScaffolding && (
                <AppButton
                  variant="outline"
                  leftIcon={<AppIcon icon={Construction} inheritColor />}
                  onClick={() => setIsRequestingScaffolding(true)}
                >
                  Request scaffolding
                </AppButton>
              )}
              {canShowSubmitVariation && (
                <AppButton
                  variant="outline"
                  leftIcon={<AppIcon icon={FilePlus2} inheritColor />}
                  onClick={() => setIsSubmittingVariation(true)}
                >
                  Submit variation
                </AppButton>
              )}
              {canShowComplete && (
                <AppButton
                  disabled={missingStep !== null}
                  leftIcon={<AppIcon icon={CircleCheck} inheritColor />}
                  onClick={() => setIsCompleting(true)}
                >
                  Complete visit
                </AppButton>
              )}
            </div>
          )
        }
      >
        {isPending && <AppLoader />}
        {missingStep && (
          <p className="mb-4 text-muted-foreground">
            {missingStep} before completing the visit.
          </p>
        )}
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

      {visit?.variation.required && (
        <VisitVariationCard variation={visit.variation} />
      )}

      {isSubmittingVariation && (
        <VariationDialog
          visitId={visitId}
          onClose={() => setIsSubmittingVariation(false)}
        />
      )}

      {isCompleting && (
        <CompleteVisitDialog
          visitId={visitId}
          onClose={() => setIsCompleting(false)}
        />
      )}

      <ConfirmDialog
        open={isRequestingScaffolding}
        title="Request scaffolding"
        description="Ask for scaffolding on this visit."
        message="The request can be sent only once and cannot be undone."
        errorMessage={getApiErrorMessage(scaffolding.error)}
        confirmLabel="Send request"
        variant="warning"
        icon={Construction}
        onConfirm={handleRequestScaffolding}
        onClose={handleCloseScaffolding}
        isPending={scaffolding.isPending}
      />
    </>
  );
};

export default OperativeJobVisitDetail;

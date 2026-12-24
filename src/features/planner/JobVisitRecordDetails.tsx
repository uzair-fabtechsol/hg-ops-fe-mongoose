// IMPORTS
import {
  Ban,
  CalendarClock,
  CalendarPlus,
  PencilLine,
  Trash2,
} from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router";

import AppAlert from "@/components/common/AppAlert";
import AppButton from "@/components/common/AppButton";
import AppIcon from "@/components/common/AppIcon";
import AppPageLoader from "@/components/common/AppPageLoader";
import ConfirmDialog from "@/components/common/ConfirmDialog";
import FormSection from "@/components/common/FormSection";
import KeyValueBoxes from "@/components/common/KeyValueBoxes";
import PageFlexCol from "@/components/common/PageFlexCol";
import PageHeader from "@/components/common/PageHeader";
import StatusBadge from "@/components/common/StatusBadge";
import { JOB_VISIT_STATUS_TONES } from "@/constants/jobVisit";
import { useGetJobDetails } from "@/hooks/useJobHook";
import {
  useDeleteJobVisit,
  useGetJobVisitDetails,
} from "@/hooks/useJobVisitHook";
import type {
  JobVisitRecordDetailsProps,
  VisitStatusAction,
} from "@/types/planner";
import { camelToTitleCase, formatUtcDate } from "@/utils/format";
import {
  getVisitGangItems,
  getVisitItems,
  getVisitJobItems,
} from "@/utils/jobVisitDetails";

import JobVisitDialog from "./JobVisitDialog";
import RescheduleVisitDialog from "./RescheduleVisitDialog";
import VisitStatusDialog from "./VisitStatusDialog";

// Everything about the job visit with this ID
// CMP
const JobVisitRecordDetails = ({ visitId }: JobVisitRecordDetailsProps) => {
  // VARS
  const navigate = useNavigate();
  const { data, isPending } = useGetJobVisitDetails(visitId);
  const visit = data?.data.jobVisit;
  // NOTE: the job gives the edit form its contract and due dates, so the planner sees a wrong date before saving
  const jobId = visit?.jobDetails?._id ?? "";
  const { data: jobResponse } = useGetJobDetails(jobId);
  const [isEditing, setIsEditing] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isRescheduling, setIsRescheduling] = useState(false);
  const [statusAction, setStatusAction] = useState<VisitStatusAction | null>(
    null,
  );
  const { mutate: deleteVisit, isPending: isDeleting } = useDeleteJobVisit();

  // FUNCTIONS
  // After a failure the dialog stays open, with the reason shown in a toast
  const handleDelete = () => {
    deleteVisit(visitId, {
      onSuccess: () => {
        setIsDeleteOpen(false);
        // NOTE: the deleted visit has no page any more, so go back to its job
        navigate(jobId ? `/planner/jobs/${jobId}` : "/planner/jobs", {
          replace: true,
        });
      },
    });
  };

  // JSX
  if (isPending) return <AppPageLoader />;

  if (!visit) {
    return (
      <PageFlexCol backButton>
        <AppAlert variant="danger" title="The job visit could not be loaded" />
      </PageFlexCol>
    );
  }

  // NOTE: the API changes or deletes only a planned visit
  const isPlanned = visit.status === "planned";
  // NOTE: the API postpones a planned or ongoing visit, and cancels a postponed one too
  const canPostpone = isPlanned || visit.status === "ongoing";
  const canCancel = canPostpone || visit.status === "postponed";
  // NOTE: a visit whose timers were started before it was postponed cannot be planned again
  const canReschedule =
    visit.status === "postponed" && !visit.visitTimeSheet?.length;
  // NOTE: the API sends null when the job or gang no longer exists, so its section is left out
  const sections = [
    { title: "Visit details", items: getVisitItems(visit) },
    { title: "Job", items: getVisitJobItems(visit) },
    { title: "Gang", items: getVisitGangItems(visit) },
  ].filter(({ items }) => items.length > 0);

  return (
    <PageFlexCol backButton>
      <PageHeader
        pageHeading={visit.title}
        pageDescription={`${visit.code} · Visit #${visit.visitNumber} · ${formatUtcDate(visit.visitDate)}${
          visit.jobDetails ? ` · ${visit.jobDetails.address}` : ""
        }`}
        pageHeaderRightSection={
          <div className="flex flex-wrap items-center justify-end gap-2">
            <StatusBadge
              label={camelToTitleCase(visit.jobVisitType)}
              tone="neutral"
            />
            <StatusBadge
              label={camelToTitleCase(visit.status)}
              tone={JOB_VISIT_STATUS_TONES[visit.status]}
            />
            {canReschedule && (
              <AppButton
                leftIcon={<AppIcon icon={CalendarPlus} inheritColor />}
                onClick={() => setIsRescheduling(true)}
              >
                Plan again
              </AppButton>
            )}
            {canPostpone && (
              <AppButton
                variant="outline"
                leftIcon={<AppIcon icon={CalendarClock} inheritColor />}
                onClick={() => setStatusAction("postponed")}
              >
                Postpone
              </AppButton>
            )}
            {canCancel && (
              <AppButton
                variant="outline"
                leftIcon={<AppIcon icon={Ban} inheritColor />}
                onClick={() => setStatusAction("cancelled")}
              >
                Cancel visit
              </AppButton>
            )}
            {isPlanned && (
              <>
                <AppButton
                  variant="outline"
                  leftIcon={<AppIcon icon={Trash2} inheritColor />}
                  onClick={() => setIsDeleteOpen(true)}
                >
                  Delete
                </AppButton>
                <AppButton
                  leftIcon={<AppIcon icon={PencilLine} inheritColor />}
                  onClick={() => setIsEditing(true)}
                >
                  Update
                </AppButton>
              </>
            )}
          </div>
        }
      />

      {sections.map(({ title, items }, index) => (
        <FormSection key={title} number={index + 1} title={title}>
          <KeyValueBoxes items={items} />
        </FormSection>
      ))}

      {isEditing && (
        <JobVisitDialog
          job={jobResponse?.data.job}
          visit={visit}
          open={isEditing}
          onClose={() => setIsEditing(false)}
        />
      )}
      {isRescheduling && (
        <RescheduleVisitDialog
          job={jobResponse?.data.job}
          visit={visit}
          onClose={() => setIsRescheduling(false)}
        />
      )}
      {statusAction && (
        <VisitStatusDialog
          visitId={visitId}
          status={statusAction}
          onClose={() => setStatusAction(null)}
        />
      )}
      {/* NOTE: it stays on screen while the request runs */}
      <ConfirmDialog
        open={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        variant="danger"
        icon={Trash2}
        title="Delete the visit?"
        description="This cannot be undone."
        message={`${visit.title} (${visit.code}) on ${formatUtcDate(visit.visitDate)} will be deleted. The gang's other visits keep their numbers.`}
        confirmLabel="Delete visit"
        onConfirm={handleDelete}
        isPending={isDeleting}
      />
    </PageFlexCol>
  );
};

export default JobVisitRecordDetails;

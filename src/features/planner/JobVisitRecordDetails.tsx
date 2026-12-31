// IMPORTS
import {
  Ban,
  CalendarClock,
  CalendarPlus,
  Clock,
  Construction,
  LockOpen,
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
import GangRoster from "@/components/common/GangRoster";
import KeyValueBoxes from "@/components/common/KeyValueBoxes";
import PageFlexCol from "@/components/common/PageFlexCol";
import PageHeader from "@/components/common/PageHeader";
import StatusBadge from "@/components/common/StatusBadge";
import VisitHistory from "@/components/common/VisitHistory";
import VisitReportButton from "@/components/common/VisitReportButton";
import VisitVariationCard from "@/components/common/VisitVariationCard";
import { JOB_VISIT_STATUS_TONES } from "@/constants/jobVisit";
import { useGetJobDetails } from "@/hooks/useJobHook";
import {
  useDeleteJobVisit,
  useGetJobVisitDetails,
  useUnblockJobVisit,
} from "@/hooks/useJobVisitHook";
import type { JobVisitVariation } from "@/response-types/jobVisitResponseType";
import type {
  JobVisitRecordDetailsProps,
  VisitStatusAction,
} from "@/types/planner";
import {
  camelToTitleCase,
  formatDateTime,
  formatUtcDate,
} from "@/utils/format";
import {
  getVisitGangItems,
  getVisitItems,
  getVisitJobItems,
} from "@/utils/jobVisitDetails";
import {
  isVisitBlocked,
  hasApprovedTimeSheet,
  isVisitTimerActive,
} from "@/utils/visitTimer";

import JobVisitDialog from "./JobVisitDialog";
import RejectVariationDialog from "./RejectVariationDialog";
import RescheduleVisitDialog from "./RescheduleVisitDialog";
import VisitLeaderNotes from "./VisitLeaderNotes";
import VisitMaterialsUsed from "./VisitMaterialsUsed";
import VisitMethodStatements from "./VisitMethodStatements";
import VisitPhotoGrid from "./VisitPhotoGrid";
import VisitRiskAssessments from "./VisitRiskAssessments";
import VisitSorLines from "./VisitSorLines";
import VisitTimeSheet from "./VisitTimeSheet";
import VisitTimeSheetDialog from "./VisitTimeSheetDialog";
import VisitStatusDialog from "./VisitStatusDialog";

// Everything about the job visit with this ID
// CMP
const JobVisitRecordDetails = ({
  visitId,
  requestType,
}: JobVisitRecordDetailsProps) => {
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
  const [isTimeOpen, setIsTimeOpen] = useState(false);
  const [statusAction, setStatusAction] = useState<VisitStatusAction | null>(
    null,
  );
  const { mutate: deleteVisit, isPending: isDeleting } = useDeleteJobVisit();
  const [rejecting, setRejecting] = useState<JobVisitVariation | null>(null);
  const [isUnblocking, setIsUnblocking] = useState(false);
  const { mutate: unblockVisit, isPending: isRemovingBlock } =
    useUnblockJobVisit();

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

  const handleUnblock = () =>
    unblockVisit(visitId, { onSuccess: () => setIsUnblocking(false) });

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
  const isBlocked = isVisitBlocked(visit);
  // NOTE: the API postpones a planned or ongoing visit, and cancels a postponed one too
  const canPostpone = isPlanned || visit.status === "ongoing";
  const canCancel = canPostpone || visit.status === "postponed";
  const isTimeLocked = hasApprovedTimeSheet(visit.visitTimeSheet ?? []);
  // NOTE: the server corrects no time while any timer of the visit is running or paused
  const isTimerOpen = isVisitTimerActive({
    visitTimeSheet: visit.visitTimeSheet ?? [],
  });
  // NOTE: a visit whose timers were started before it was postponed cannot be planned again
  const canReschedule =
    visit.status === "postponed" &&
    !visit.visitTimeSheet?.some(({ startedAt }) => startedAt);
  const visitItems = [
    ...getVisitItems(visit),
    {
      label: "Outcome recorded",
      value: visit.outcome ? formatDateTime(visit.outcome.recordedAt) : "—",
    },
    { label: "RAMS completed", value: visit.ramsCompleted ? "Yes" : "No" },
  ];
  // NOTE: the API sends null when the job or gang no longer exists, and on an old visit no copy of the gang
  const jobItems = getVisitJobItems(visit);
  const gangItems = getVisitGangItems(visit);
  const gang = visit.gangSnapshot;

  const sections = [
    {
      title: "Visit details",
      content: <KeyValueBoxes items={visitItems} />,
    },
    jobItems.length > 0 && {
      title: "Job",
      content: <KeyValueBoxes items={jobItems} />,
    },
    (gangItems.length > 0 || gang) && {
      title: "Gang",
      content: (
        <div className="flex flex-col gap-3">
          <KeyValueBoxes
            items={[
              ...gangItems,
              ...(gang
                ? [
                    { label: "People", value: gang.totalMembers },
                    {
                      label: "Understaffed",
                      value: gang.isUnderstaffed ? "Yes" : "No",
                    },
                  ]
                : []),
            ]}
          />
          {gang && (
            <>
              <p className="text-muted-foreground">
                The gang as it was when the visit was created.
              </p>
              <GangRoster
                leader={gang.gangLeader}
                members={gang.gangMembers}
                showsCoverDetails
              />
            </>
          )}
        </div>
      ),
    },
    {
      title: "Time sheet",
      content: <VisitTimeSheet timeSheets={visit.visitTimeSheet} />,
    },
    {
      title: "Material used",
      content: (
        <VisitMaterialsUsed
          materialsUsed={visit.materialsUsed ?? []}
          totalInPence={visit.totalMaterialCostInPence}
        />
      ),
    },
    { title: "SOR lines", content: <VisitSorLines visitId={visitId} /> },
    {
      title: "Risk assessment",
      content: <VisitRiskAssessments riskAssessments={visit.riskAssessments} />,
    },
    {
      title: "Method statement",
      content: (
        <VisitMethodStatements methodStatements={visit.methodStatements} />
      ),
    },
    {
      title: "Before photos",
      content: (
        <VisitPhotoGrid
          photos={visit.beforePhotos}
          title="Before photo"
          emptyText="No before photos were added."
        />
      ),
    },
    {
      title: "After photos",
      content: (
        <VisitPhotoGrid
          photos={visit.afterPhotos}
          title="After photo"
          emptyText="No after photos were added."
        />
      ),
    },
    {
      title: "Leader notes",
      content: <VisitLeaderNotes leaderNotes={visit.leaderNotes} />,
    },
    {
      title: "Summary",
      content: visit.summary ? (
        <p className="whitespace-pre-wrap wrap-break-word">{visit.summary}</p>
      ) : (
        <p className="text-muted-foreground">No summary was written.</p>
      ),
    },
    { title: "History", content: <VisitHistory visitId={visitId} /> },
  ].filter((section) => !!section);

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
            {visit.isPdfGenerated && <VisitReportButton visitId={visitId} />}
            {/* TODO: connect this button to an API. It does nothing for now */}
            {requestType === "scaffolding" && (
              <AppButton
                leftIcon={<AppIcon icon={Construction} inheritColor />}
              >
                Request scaffolding
              </AppButton>
            )}
            {!requestType && (
              <>
                {!isTimeLocked && (
                  <AppButton
                    variant="outline"
                    disabled={isTimerOpen}
                    leftIcon={<AppIcon icon={Clock} inheritColor />}
                    onClick={() => setIsTimeOpen(true)}
                  >
                    Edit time
                  </AppButton>
                )}
                {isBlocked && (
                  <AppButton
                    leftIcon={<AppIcon icon={LockOpen} inheritColor />}
                    onClick={() => setIsUnblocking(true)}
                  >
                    Remove block
                  </AppButton>
                )}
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
              </>
            )}
          </div>
        }
      />

      {isBlocked && (
        <AppAlert
          variant="danger"
          title="Visit blocked"
          description={visit.plannerBlock.reason}
        />
      )}

      {/* NOTE: the alert is about the Edit time button, which the request pages do not have */}
      {isTimerOpen && !requestType && (
        <AppAlert
          variant="info"
          title="Times cannot be edited while a timer is running or paused"
          description="Every timer stops when the visit is completed."
        />
      )}

      {requestType === "variation" &&
        visit.variations.map((variation) => (
          <VisitVariationCard
            key={variation._id}
            variation={variation}
            // NOTE: the server rejects only a variation that is not approved or rejected yet
            onReject={
              variation.status === "draft" ||
              variation.status === "submittedInConnect"
                ? setRejecting
                : undefined
            }
          />
        ))}

      {sections.map(({ title, content }, index) => (
        <FormSection key={title} number={index + 1} title={title}>
          {content}
        </FormSection>
      ))}

      {rejecting && (
        <RejectVariationDialog
          visitId={visitId}
          variation={rejecting}
          onClose={() => setRejecting(null)}
        />
      )}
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
      {isTimeOpen && (
        <VisitTimeSheetDialog
          visitId={visitId}
          timeSheets={visit.visitTimeSheet ?? []}
          onClose={() => setIsTimeOpen(false)}
        />
      )}
      {statusAction && (
        <VisitStatusDialog
          visitId={visitId}
          status={statusAction}
          onClose={() => setStatusAction(null)}
        />
      )}
      <ConfirmDialog
        open={isUnblocking}
        onClose={() => setIsUnblocking(false)}
        variant="warning"
        icon={LockOpen}
        title="Remove the block?"
        description="The gang can work on this visit again."
        message="The answer stays No and the timers stay paused until the gang leader resumes them."
        confirmLabel="Remove block"
        onConfirm={handleUnblock}
        isPending={isRemovingBlock}
      />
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

// IMPORTS
import {
  CalendarPlus,
  PencilLine,
  Repeat,
  UserMinus,
  UserPlus,
} from "lucide-react";
import { useState } from "react";
import { useLocation, useNavigate } from "react-router";

import AppAlert from "@/components/common/AppAlert";
import AppButton from "@/components/common/AppButton";
import AppIcon from "@/components/common/AppIcon";
import AppPageLoader from "@/components/common/AppPageLoader";
import ConfirmDialog from "@/components/common/ConfirmDialog";
import FormSection from "@/components/common/FormSection";
import JobVisitsTable from "@/components/common/JobVisitsTable";
import KeyValueBoxes from "@/components/common/KeyValueBoxes";
import PageFlexCol from "@/components/common/PageFlexCol";
import PageHeader from "@/components/common/PageHeader";
import StatusBadge from "@/components/common/StatusBadge";
import Timeline from "@/components/common/Timeline";
import { JOB_STATUS_TONES } from "@/constants/jobColumns";
import { useGetJobDetails, useUnassignJobGang } from "@/hooks/useJobHook";
import { useGetJobVisits } from "@/hooks/useJobVisitHook";
import type { JobPageState, JobRecordDetailsProps } from "@/types/planner";
import { camelToTitleCase } from "@/utils/format";
import { getClientItems, getCompanyItems } from "@/utils/jobRecords";
import {
  getAssignmentItems,
  getContractItems,
  getJobItems,
  toTimelineItem,
} from "@/utils/jobDetails";

import JobAssignGangDialog from "./JobAssignGangDialog";
import JobEditDialog from "./JobEditDialog";
import JobLocationDetails from "./JobLocationDetails";
import JobVisitDialog from "./JobVisitDialog";

// Everything about the job with this ID
// CMP
const JobRecordDetails = ({ jobId }: JobRecordDetailsProps) => {
  // VARS
  const { data, isPending } = useGetJobDetails(jobId);
  const job = data?.data.job;
  // NOTE: the API refuses to move or unassign a job that has any visit, so one visit is enough to know
  const { data: visitsData, isPending: isVisitsPending } = useGetJobVisits({
    jobId,
    limit: 1,
  });
  const hasVisits = (visitsData?.data.pagination.totalDocuments ?? 0) > 0;
  const [isEditing, setIsEditing] = useState(false);
  const [isAssignDialogOpen, setIsAssignDialogOpen] = useState(false);
  const [isUnassignOpen, setIsUnassignOpen] = useState(false);
  const { pathname, state } = useLocation();
  const navigate = useNavigate();
  // NOTE: set when the planner has just said that a variation needs a new visit
  const newVisitVariation = (state as JobPageState | null)?.newVisitVariation;
  const [isVisitDialogOpen, setIsVisitDialogOpen] = useState(
    Boolean(newVisitVariation),
  );
  const { mutate: unassignGang, isPending: isUnassigning } =
    useUnassignJobGang();

  // FUNCTIONS
  // After a failure the dialog stays open, with the reason shown in a toast
  const handleUnassign = () => {
    unassignGang(jobId, { onSuccess: () => setIsUnassignOpen(false) });
  };

  const closeVisitDialog = () => {
    setIsVisitDialogOpen(false);
    // Forgotten, so a reload or the next visit does not start with the variation
    if (newVisitVariation) navigate(pathname, { replace: true, state: null });
  };

  // JSX
  if (isPending) return <AppPageLoader />;

  if (!job) {
    return (
      <PageFlexCol backButton>
        <AppAlert variant="danger" title="The job could not be loaded" />
      </PageFlexCol>
    );
  }

  const {
    companyDetails,
    clientDetails,
    contractDetails,
    priorityRuleDetails,
    jobChangeHistoryDetails,
    jobAssignmentDetails,
    status,
  } = job;
  // NOTE: the API moves or unassigns only an allocated job that has a gang
  const canChangeGang = status === "allocated" && Boolean(jobAssignmentDetails);
  const isGangChangeBlocked = isVisitsPending || hasVisits;
  const gangChangeBlockedReason = hasVisits
    ? "A job with visits cannot change its gang"
    : undefined;
  const gangCode = jobAssignmentDetails?.gangDetails?.gangCode;
  // NOTE: a private job has no contract, so the sections are numbered from the list
  const sections = [
    { title: "Job details", items: getJobItems(job) },
    // NOTE: the API sends null until a gang is assigned, so the section shows only then
    ...(jobAssignmentDetails
      ? [
          {
            title: "Assigned gang",
            items: getAssignmentItems(jobAssignmentDetails),
          },
        ]
      : []),
    // NOTE: the API sends null when a linked record no longer exists, so its section is left out
    ...(priorityRuleDetails
      ? [
          {
            title: "Priority rule",
            items: [
              { label: "Title", value: priorityRuleDetails.title },
              { label: "Description", value: priorityRuleDetails.description },
              { label: "Target days", value: priorityRuleDetails.targetDays },
            ],
          },
        ]
      : []),
    ...(companyDetails
      ? [
          {
            title: "Company",
            items: [
              { label: "Name", value: companyDetails.registeredBusinessName },
              ...getCompanyItems(companyDetails),
            ],
          },
        ]
      : []),
    ...(clientDetails
      ? [
          {
            title: "Client",
            items: [
              { label: "Name", value: clientDetails.fullName },
              ...getClientItems(clientDetails),
            ],
          },
        ]
      : []),
    ...(contractDetails
      ? [{ title: "Contract", items: getContractItems(contractDetails) }]
      : []),
  ];

  return (
    <PageFlexCol backButton>
      <PageHeader
        pageHeading={
          <span className="block truncate" title={job.title}>
            {job.title}
          </span>
        }
        pageDescription={
          <span className="block truncate" title={job.address}>
            {job.code} · {job.address}
          </span>
        }
        pageHeaderRightSection={
          <div className="flex flex-wrap items-center justify-end gap-2">
            <StatusBadge
              label={camelToTitleCase(status)}
              tone={JOB_STATUS_TONES[status]}
            />
            {status === "new" && !jobAssignmentDetails && (
              <AppButton
                leftIcon={<AppIcon icon={UserPlus} inheritColor />}
                onClick={() => setIsAssignDialogOpen(true)}
              >
                Assign
              </AppButton>
            )}
            {canChangeGang && (
              <>
                <AppButton
                  variant="outline"
                  leftIcon={<AppIcon icon={UserMinus} inheritColor />}
                  disabled={isGangChangeBlocked}
                  title={gangChangeBlockedReason}
                  onClick={() => setIsUnassignOpen(true)}
                >
                  Unassign
                </AppButton>
                <AppButton
                  leftIcon={<AppIcon icon={Repeat} inheritColor />}
                  disabled={isGangChangeBlocked}
                  title={gangChangeBlockedReason}
                  onClick={() => setIsAssignDialogOpen(true)}
                >
                  Change gang
                </AppButton>
              </>
            )}
            {/* NOTE: the API creates a visit only for an allocated job */}
            {status === "allocated" && (
              <AppButton
                leftIcon={<AppIcon icon={CalendarPlus} inheritColor />}
                onClick={() => setIsVisitDialogOpen(true)}
              >
                Create job visit
              </AppButton>
            )}
            <AppButton
              leftIcon={<AppIcon icon={PencilLine} inheritColor />}
              onClick={() => setIsEditing(true)}
            >
              Edit job
            </AppButton>
          </div>
        }
      />

      {newVisitVariation && status !== "allocated" && (
        <AppAlert
          variant="warning"
          title="A new visit cannot be created for this job"
          description="A visit can only be created while the job is allocated to a gang."
        />
      )}

      {sections.map(({ title, items }, index) => (
        <FormSection key={title} number={index + 1} title={title}>
          <div className="space-y-4">
            <KeyValueBoxes items={items} />
            {title === "Job details" && (
              <JobLocationDetails location={job.location} />
            )}
          </div>
        </FormSection>
      ))}

      <FormSection number={sections.length + 1} title="Job visits">
        <JobVisitsTable jobId={jobId} />
      </FormSection>

      <FormSection number={sections.length + 2} title="Change history">
        {jobChangeHistoryDetails.length === 0 ? (
          <p className="text-muted-foreground">No changes have been recorded</p>
        ) : (
          <Timeline items={jobChangeHistoryDetails.map(toTimelineItem)} />
        )}
      </FormSection>

      {isEditing && (
        <JobEditDialog job={job} onClose={() => setIsEditing(false)} />
      )}
      {isAssignDialogOpen && (
        <JobAssignGangDialog
          job={job}
          open={isAssignDialogOpen}
          onClose={() => setIsAssignDialogOpen(false)}
        />
      )}
      {isVisitDialogOpen && status === "allocated" && (
        <JobVisitDialog
          job={job}
          initialVariation={newVisitVariation}
          open={isVisitDialogOpen}
          onClose={closeVisitDialog}
        />
      )}
      {/* NOTE: it stays on screen while the request runs */}
      <ConfirmDialog
        open={isUnassignOpen}
        onClose={() => setIsUnassignOpen(false)}
        variant="warning"
        icon={UserMinus}
        title="Unassign the gang?"
        description="The job goes back to waiting for a gang."
        message={`This job will be taken off ${gangCode ? `gang ${gangCode}` : "its gang"} and its status will go back to New.`}
        confirmLabel="Unassign gang"
        onConfirm={handleUnassign}
        isPending={isUnassigning}
      />
    </PageFlexCol>
  );
};

export default JobRecordDetails;

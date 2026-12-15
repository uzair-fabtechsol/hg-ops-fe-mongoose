// IMPORTS
import { PencilLine } from "lucide-react";
import { useState } from "react";

import AppAlert from "@/components/common/AppAlert";
import AppButton from "@/components/common/AppButton";
import AppIcon from "@/components/common/AppIcon";
import AppPageLoader from "@/components/common/AppPageLoader";
import FormSection from "@/components/common/FormSection";
import KeyValueBoxes from "@/components/common/KeyValueBoxes";
import PageFlexCol from "@/components/common/PageFlexCol";
import PageHeader from "@/components/common/PageHeader";
import StatusBadge from "@/components/common/StatusBadge";
import Timeline from "@/components/common/Timeline";
import { JOB_STATUS_TONES } from "@/constants/jobColumns";
import { useGetJobDetails } from "@/hooks/useJobHook";
import type { JobRecordDetailsProps } from "@/types/planner";
import { camelToTitleCase } from "@/utils/format";
import { getClientItems, getCompanyItems } from "@/utils/jobRecords";
import {
  getContractItems,
  getJobItems,
  toTimelineItem,
} from "@/utils/jobDetails";

import JobAssignGangDialog from "./JobAssignGangDialog";
import JobEditDialog from "./JobEditDialog";
import JobLocationDetails from "./JobLocationDetails";

// Everything about the job with this ID
// CMP
const JobRecordDetails = ({ jobId }: JobRecordDetailsProps) => {
  // VARS
  const { data, isPending } = useGetJobDetails(jobId);
  const job = data?.data.job;
  const [isEditing, setIsEditing] = useState(false);
  const [isAssignDialogOpen, setIsAssignDialogOpen] = useState(false);

  // FUNCTIONS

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
    status,
  } = job;
  // NOTE: a private job has no contract, so the sections are numbered from the list
  const sections = [
    { title: "Job details", items: getJobItems(job) },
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
          <span
            className="block truncate"
            title={job.connectReference ?? job.address}
          >
            {job.connectReference ?? job.address}
          </span>
        }
        pageDescription={
          <span className="block truncate" title={job.address}>
            {job.address}
          </span>
        }
        pageHeaderRightSection={
          <div className="flex flex-wrap items-center justify-end gap-2">
            <StatusBadge
              label={camelToTitleCase(status)}
              tone={JOB_STATUS_TONES[status]}
            />
            {status === "new" && !job.jobAssignmentDetails && (
              <AppButton size="sm" onClick={() => setIsAssignDialogOpen(true)}>
                Assign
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

      <FormSection number={sections.length + 1} title="Change history">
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
    </PageFlexCol>
  );
};

export default JobRecordDetails;

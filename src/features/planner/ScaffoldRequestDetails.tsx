// IMPORTS
import { ExternalLink } from "lucide-react";

import AppAlert from "@/components/common/AppAlert";
import AppButton from "@/components/common/AppButton";
import AppIcon from "@/components/common/AppIcon";
import AppPageLoader from "@/components/common/AppPageLoader";
import FormSection from "@/components/common/FormSection";
import KeyValueBoxes from "@/components/common/KeyValueBoxes";
import PageFlexCol from "@/components/common/PageFlexCol";
import PageHeader from "@/components/common/PageHeader";
import StatusBadge from "@/components/common/StatusBadge";
import { JOB_VISIT_STATUS_TONES } from "@/constants/jobVisit";
import { useGetJobVisitDetails } from "@/hooks/useJobVisitHook";
import type { ScaffoldRequestDetailsProps } from "@/types/planner";
import { camelToTitleCase, formatUtcDate } from "@/utils/format";
import { getVisitItems, getVisitJobItems } from "@/utils/jobVisitDetails";
import { isVisitBlocked } from "@/utils/visitTimer";

import VisitGangDetails from "./VisitGangDetails";
import VisitLeaderNotes from "./VisitLeaderNotes";
import VisitPhotoGrid from "./VisitPhotoGrid";

// What the planner needs to arrange the scaffolding a gang asked for on a visit. Changes to the visit are made on its own page
// CMP
const ScaffoldRequestDetails = ({ visitId }: ScaffoldRequestDetailsProps) => {
  // VARS
  const { data, isPending } = useGetJobVisitDetails(visitId);
  const visit = data?.data.jobVisit;

  // FUNCTIONS

  // JSX
  if (isPending) return <AppPageLoader />;

  if (!visit) {
    return (
      <PageFlexCol backButton>
        <AppAlert variant="danger" title="The job visit could not be loaded" />
      </PageFlexCol>
    );
  }

  // NOTE: the API sends null when the job or gang no longer exists
  const jobItems = getVisitJobItems(visit);
  const sections = [
    {
      title: "Visit details",
      content: <KeyValueBoxes items={getVisitItems(visit)} />,
    },
    jobItems.length > 0 && {
      title: "Job",
      content: <KeyValueBoxes items={jobItems} />,
    },
    (visit.gangDetails || visit.gangSnapshot) && {
      title: "Gang",
      content: (
        <VisitGangDetails
          gangDetails={visit.gangDetails}
          gangSnapshot={visit.gangSnapshot}
        />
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
      title: "Leader notes",
      content: <VisitLeaderNotes leaderNotes={visit.leaderNotes} />,
    },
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
              label={camelToTitleCase(visit.status)}
              tone={JOB_VISIT_STATUS_TONES[visit.status]}
            />
            {visit.scaffoldingRequired && (
              <StatusBadge label="Scaffolding requested" tone="warning" />
            )}
            {visit.jobDetails && (
              <AppButton
                to={`/planner/jobs/${visit.jobDetails._id}/visits/${visitId}`}
                variant="outline"
                leftIcon={<AppIcon icon={ExternalLink} inheritColor />}
              >
                Open visit
              </AppButton>
            )}
          </div>
        }
      />

      {!visit.scaffoldingRequired && (
        <AppAlert
          variant="warning"
          title="Scaffolding was not requested on this visit"
        />
      )}

      {isVisitBlocked(visit) && (
        <AppAlert
          variant="danger"
          title="Visit blocked"
          description={visit.plannerBlock.reason}
        />
      )}

      {sections.map(({ title, content }, index) => (
        <FormSection key={title} number={index + 1} title={title}>
          {content}
        </FormSection>
      ))}
    </PageFlexCol>
  );
};

export default ScaffoldRequestDetails;

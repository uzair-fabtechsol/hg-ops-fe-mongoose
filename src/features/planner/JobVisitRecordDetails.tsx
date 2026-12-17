// IMPORTS
import AppAlert from "@/components/common/AppAlert";
import AppPageLoader from "@/components/common/AppPageLoader";
import FormSection from "@/components/common/FormSection";
import KeyValueBoxes from "@/components/common/KeyValueBoxes";
import PageFlexCol from "@/components/common/PageFlexCol";
import PageHeader from "@/components/common/PageHeader";
import StatusBadge from "@/components/common/StatusBadge";
import { JOB_VISIT_STATUS_TONES } from "@/constants/jobVisit";
import { useGetJobVisitDetails } from "@/hooks/useJobVisitHook";
import type { JobVisitRecordDetailsProps } from "@/types/planner";
import { camelToTitleCase, formatUtcDate } from "@/utils/format";
import {
  getVisitGangItems,
  getVisitItems,
  getVisitJobItems,
} from "@/utils/jobVisitDetails";

// Everything about the job visit with this ID
// CMP
const JobVisitRecordDetails = ({ visitId }: JobVisitRecordDetailsProps) => {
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

  // NOTE: the API sends null when the job or gang no longer exists, so its section is left out
  const sections = [
    { title: "Visit details", items: getVisitItems(visit) },
    { title: "Job", items: getVisitJobItems(visit) },
    { title: "Gang", items: getVisitGangItems(visit) },
  ].filter(({ items }) => items.length > 0);

  return (
    <PageFlexCol backButton>
      <PageHeader
        pageHeading={`Visit #${visit.visitNumber}`}
        pageDescription={`${formatUtcDate(visit.visitDate)}${
          visit.jobDetails ? ` · ${visit.jobDetails.address}` : ""
        }`}
        pageHeaderRightSection={
          <StatusBadge
            label={camelToTitleCase(visit.status)}
            tone={JOB_VISIT_STATUS_TONES[visit.status]}
          />
        }
      />

      {sections.map(({ title, items }, index) => (
        <FormSection key={title} number={index + 1} title={title}>
          <KeyValueBoxes items={items} />
        </FormSection>
      ))}
    </PageFlexCol>
  );
};

export default JobVisitRecordDetails;

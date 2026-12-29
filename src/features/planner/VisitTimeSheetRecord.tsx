// IMPORTS
import AppAlert from "@/components/common/AppAlert";
import AppPageLoader from "@/components/common/AppPageLoader";
import PageFlexCol from "@/components/common/PageFlexCol";
import PageHeader from "@/components/common/PageHeader";
import { useGetJobVisitDetails } from "@/hooks/useJobVisitHook";
import type { VisitTimeSheetRecordProps } from "@/types/planner";
import { formatUtcDate } from "@/utils/format";

import VisitTimeSheet from "./VisitTimeSheet";

// The time sheets of everyone who worked on one visit
// CMP
const VisitTimeSheetRecord = ({ visitId }: VisitTimeSheetRecordProps) => {
  // VARS
  const { data, isPending } = useGetJobVisitDetails(visitId);
  const visit = data?.data.jobVisit;

  // FUNCTIONS

  // JSX
  if (isPending) return <AppPageLoader />;

  if (!visit) {
    return (
      <PageFlexCol backButton>
        <AppAlert
          variant="danger"
          title="The time sheets could not be loaded"
        />
      </PageFlexCol>
    );
  }

  return (
    <PageFlexCol backButton>
      <PageHeader
        pageHeading={`Time sheets · ${visit.title}`}
        pageDescription={`${visit.code} · Visit #${visit.visitNumber} · ${formatUtcDate(visit.visitDate)}${
          visit.jobDetails ? ` · ${visit.jobDetails.address}` : ""
        }`}
      />
      <VisitTimeSheet timeSheets={visit.visitTimeSheet} />
    </PageFlexCol>
  );
};

export default VisitTimeSheetRecord;

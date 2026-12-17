import { useParams } from "react-router";

import { VISIT_DETAILS } from "@/dummy-data/planner/visitDetails";
import JobVisitRecordDetails from "@/features/planner/JobVisitRecordDetails";
import VisitDetail from "@/features/planner/VisitDetail";

// CMP
const PlannerVisitDetailPage = () => {
  // VARS
  const { id, visitId = "" } = useParams();
  // NOTE: a real visit has a 24 character ID. The sample screens link with a visit number.
  const isRealVisit = /^[0-9a-f]{24}$/i.test(visitId);

  // NOTE: the sample data has two visits, so any other visit shows the first one
  const visit =
    VISIT_DETAILS.find(
      ({ jobRef, number }) => jobRef === id && String(number) === visitId,
    ) ?? VISIT_DETAILS[0];

  // FUNCTIONS

  // JSX
  if (isRealVisit) {
    return <JobVisitRecordDetails key={visitId} visitId={visitId} />;
  }

  return <VisitDetail key={`${visit.jobRef}-${visit.number}`} visit={visit} />;
};

export default PlannerVisitDetailPage;

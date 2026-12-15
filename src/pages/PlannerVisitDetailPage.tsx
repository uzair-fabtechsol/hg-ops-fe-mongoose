import { useParams } from "react-router";

import { VISIT_DETAILS } from "@/dummy-data/planner/visitDetails";
import VisitDetail from "@/features/planner/VisitDetail";

// CMP CMP CMP
const PlannerVisitDetailPage = () => {
  // VARS
  const { id, visitId } = useParams();

  // NOTE: the sample data has two visits, so any other visit shows the first one
  const visit =
    VISIT_DETAILS.find(
      ({ jobRef, number }) => jobRef === id && String(number) === visitId,
    ) ?? VISIT_DETAILS[0];

  // FUNCTIONS

  // JSX JSX JSX
  return <VisitDetail key={`${visit.jobRef}-${visit.number}`} visit={visit} />;
};

export default PlannerVisitDetailPage;

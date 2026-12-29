// IMPORTS
import { useParams } from "react-router";

import VisitTimeSheetRecord from "@/features/planner/VisitTimeSheetRecord";

// CMP
const PlannerVisitTimeSheetPage = () => {
  // VARS
  const { visitId = "" } = useParams();

  // FUNCTIONS

  // JSX
  return <VisitTimeSheetRecord key={visitId} visitId={visitId} />;
};

export default PlannerVisitTimeSheetPage;

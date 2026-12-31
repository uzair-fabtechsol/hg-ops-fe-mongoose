// IMPORTS
import { useParams } from "react-router";

import ScaffoldRequestDetails from "@/features/planner/ScaffoldRequestDetails";

// CMP
const PlannerScaffoldRequestDetailsPage = () => {
  // VARS
  const { visitId = "" } = useParams();

  // FUNCTIONS

  // JSX
  return <ScaffoldRequestDetails key={visitId} visitId={visitId} />;
};

export default PlannerScaffoldRequestDetailsPage;

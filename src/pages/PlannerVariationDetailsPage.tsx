// IMPORTS
import { useParams } from "react-router";

import VisitVariations from "@/features/planner/VisitVariations";

// NOTE: it shows only the variations of the visit
// CMP
const PlannerVariationDetailsPage = () => {
  // VARS
  const { visitId = "" } = useParams();

  // FUNCTIONS

  // JSX
  return <VisitVariations key={visitId} visitId={visitId} />;
};

export default PlannerVariationDetailsPage;

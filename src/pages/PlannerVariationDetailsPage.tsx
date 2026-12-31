// IMPORTS
import { useParams } from "react-router";

import JobVisitRecordDetails from "@/features/planner/JobVisitRecordDetails";

// NOTE: it shows the job visit page with its variation, without the header buttons
// CMP
const PlannerVariationDetailsPage = () => {
  // VARS
  const { visitId = "" } = useParams();

  // FUNCTIONS

  // JSX
  return (
    <JobVisitRecordDetails
      key={visitId}
      visitId={visitId}
      requestType="variation"
    />
  );
};

export default PlannerVariationDetailsPage;

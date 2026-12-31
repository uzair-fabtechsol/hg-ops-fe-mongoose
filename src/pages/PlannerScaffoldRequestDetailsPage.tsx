// IMPORTS
import { useParams } from "react-router";

import JobVisitRecordDetails from "@/features/planner/JobVisitRecordDetails";

// NOTE: it shows the same as the job visit page, apart from the header buttons
// CMP
const PlannerScaffoldRequestDetailsPage = () => {
  // VARS
  const { visitId = "" } = useParams();

  // FUNCTIONS

  // JSX
  return (
    <JobVisitRecordDetails
      key={visitId}
      visitId={visitId}
      requestType="scaffolding"
    />
  );
};

export default PlannerScaffoldRequestDetailsPage;

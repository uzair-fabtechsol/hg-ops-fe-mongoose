// IMPORTS
import { useParams } from "react-router";

import JobVisitRecordDetails from "@/features/planner/JobVisitRecordDetails";

// NOTE: it shows the same as the job visit page, so a change there shows here too
// CMP
const PlannerScaffoldRequestDetailsPage = () => {
  // VARS
  const { visitId = "" } = useParams();

  // FUNCTIONS

  // JSX
  return <JobVisitRecordDetails key={visitId} visitId={visitId} />;
};

export default PlannerScaffoldRequestDetailsPage;

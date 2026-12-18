import { useParams } from "react-router";

import JobVisits from "@/features/operative/JobVisits";

// CMP
const OperativeJobDetailPage = () => {
  // VARS
  const { id = "" } = useParams();

  // FUNCTIONS

  // JSX
  return <JobVisits key={id} jobId={id} />;
};

export default OperativeJobDetailPage;

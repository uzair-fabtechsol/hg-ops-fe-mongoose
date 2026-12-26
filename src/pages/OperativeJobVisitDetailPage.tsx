import { useParams } from "react-router";

import JobWorkspace from "@/features/operative/JobWorkspace";

// CMP
const OperativeJobVisitDetailPage = () => {
  // VARS
  const { id = "", visitId = "" } = useParams();

  // FUNCTIONS

  // JSX
  return <JobWorkspace key={visitId} jobId={id} visitId={visitId} />;
};

export default OperativeJobVisitDetailPage;

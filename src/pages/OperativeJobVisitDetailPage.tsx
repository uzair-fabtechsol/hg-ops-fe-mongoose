import { useParams } from "react-router";

import OperativeJobVisitDetail from "@/features/operative/OperativeJobVisitDetail";

// CMP
const OperativeJobVisitDetailPage = () => {
  // VARS
  const { visitId = "" } = useParams();

  // FUNCTIONS

  // JSX
  return <OperativeJobVisitDetail visitId={visitId} />;
};

export default OperativeJobVisitDetailPage;

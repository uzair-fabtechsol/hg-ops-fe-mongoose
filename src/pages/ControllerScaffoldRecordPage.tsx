import { useParams } from "react-router";

import ScaffoldRecord from "@/features/controller/ScaffoldRecord";

// CMP CMP CMP
const ControllerScaffoldRecordPage = () => {
  // VARS
  const { id = "" } = useParams();

  // FUNCTIONS

  // JSX JSX JSX
  return <ScaffoldRecord key={id} scaffold={id} />;
};

export default ControllerScaffoldRecordPage;

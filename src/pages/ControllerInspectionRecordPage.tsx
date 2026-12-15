import { useParams } from "react-router";

import InspectionRecord from "@/features/controller/InspectionRecord";

// CMP CMP CMP
const ControllerInspectionRecordPage = () => {
  // VARS
  const { id = "" } = useParams();

  // FUNCTIONS

  // JSX JSX JSX
  return <InspectionRecord key={id} scaffold={id} />;
};

export default ControllerInspectionRecordPage;

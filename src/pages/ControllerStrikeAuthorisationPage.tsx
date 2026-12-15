import { useParams } from "react-router";

import StrikeAuthorisation from "@/features/controller/StrikeAuthorisation";

// CMP CMP CMP
const ControllerStrikeAuthorisationPage = () => {
  // VARS
  const { id = "" } = useParams();

  // FUNCTIONS

  // JSX JSX JSX
  return <StrikeAuthorisation key={id} scaffold={id} />;
};

export default ControllerStrikeAuthorisationPage;

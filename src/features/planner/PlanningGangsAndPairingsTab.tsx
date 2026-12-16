// IMPORTS
import GangsTab from "@/components/common/GangsTab";
import { PLANNER_GANG_DETAILS_PATH } from "@/constants/gang";

// The gangs, the same as the administrator sees them, with the planner's own gang details page
// CMP
const PlanningGangsAndPairingsTab = () => {
  // VARS

  // FUNCTIONS

  // JSX
  return <GangsTab gangDetailsBasePath={PLANNER_GANG_DETAILS_PATH} />;
};

export default PlanningGangsAndPairingsTab;

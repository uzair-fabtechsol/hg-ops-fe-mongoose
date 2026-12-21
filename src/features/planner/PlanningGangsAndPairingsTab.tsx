// IMPORTS
import GangsTab from "@/components/common/GangsTab";
import {
  PLANNER_GANG_DETAILS_PATH,
  PLANNER_GANG_TYPE_OPTIONS,
} from "@/constants/gang";

// The roofing gangs, with the planner's own gang details page
// CMP
const PlanningGangsAndPairingsTab = () => {
  // VARS

  // FUNCTIONS

  // JSX
  return (
    <GangsTab
      gangDetailsBasePath={PLANNER_GANG_DETAILS_PATH}
      typeOptions={PLANNER_GANG_TYPE_OPTIONS}
    />
  );
};

export default PlanningGangsAndPairingsTab;

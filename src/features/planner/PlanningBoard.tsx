// IMPORTS
import PageTabs from "@/components/common/PageTabs";

import PlanningBoardTab from "./PlanningBoardTab";
import PlanningGangsAndPairingsTab from "./PlanningGangsAndPairingsTab";
import PlanningJobMapTab from "./PlanningJobMapTab";

// CMP CMP CMP
const PlanningBoard = () => {
  // VARS

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <PageTabs
      tabs={[
        {
          value: "planning-board",
          label: "Planning board",
          content: <PlanningBoardTab />,
        },
        {
          value: "job-map",
          label: "Job map",
          content: <PlanningJobMapTab />,
        },
        {
          value: "gangs-and-pairings",
          label: "Gangs & pairings",
          content: <PlanningGangsAndPairingsTab />,
        },
      ]}
    />
  );
};

export default PlanningBoard;

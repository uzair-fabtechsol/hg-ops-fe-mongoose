// IMPORTS
import PageTabs from "@/components/common/PageTabs";

import ErectionsQueueTab from "./ErectionsQueueTab";
import NewStandaloneJobTab from "./NewStandaloneJobTab";
import ScaffoldBoardTab from "./ScaffoldBoardTab";
import ScaffoldJobsTab from "./ScaffoldJobsTab";

// CMP CMP CMP
const Erections = () => {
  // VARS

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <PageTabs
      tabs={[
        {
          value: "erections-queue",
          label: "Erections queue",
          content: <ErectionsQueueTab />,
        },
        {
          value: "scaffold-jobs",
          label: "Scaffold jobs",
          content: <ScaffoldJobsTab />,
        },
        {
          value: "scaffold-board",
          label: "Scaffold board",
          content: <ScaffoldBoardTab />,
        },
        {
          value: "new-standalone-job",
          label: "New standalone job",
          content: <NewStandaloneJobTab />,
        },
      ]}
    />
  );
};

export default Erections;

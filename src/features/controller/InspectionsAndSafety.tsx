// IMPORTS
import PageTabs from "@/components/common/PageTabs";

import DoNotUseTab from "./DoNotUseTab";
import InspectionRegisterTab from "./InspectionRegisterTab";
import RemedialActionsTab from "./RemedialActionsTab";
import ReportsToReviewTab from "./ReportsToReviewTab";

// CMP CMP CMP
const InspectionsAndSafety = () => {
  // VARS

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <PageTabs
      tabs={[
        {
          value: "reports-to-review",
          label: "Reports to review",
          content: <ReportsToReviewTab />,
        },
        {
          value: "inspection-register",
          label: "Inspection register",
          content: <InspectionRegisterTab />,
        },
        {
          value: "remedial-actions",
          label: "Remedial actions",
          content: <RemedialActionsTab />,
        },
        {
          value: "do-not-use",
          label: "Do Not Use",
          content: <DoNotUseTab />,
        },
      ]}
    />
  );
};

export default InspectionsAndSafety;

// IMPORTS
import PageTabs from "@/components/common/PageTabs";

import LiveOperationsActivityFeedTab from "./LiveOperationsActivityFeedTab";
import LiveOperationsAlertsAndActionsTab from "./LiveOperationsAlertsAndActionsTab";
import LiveOperationsDashboardTab from "./LiveOperationsDashboardTab";

// CMP CMP CMP
const LiveOperations = () => {
  // VARS

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <PageTabs
      tabs={[
        {
          value: "live-operations",
          label: "Live operations",
          content: <LiveOperationsDashboardTab />,
        },
        {
          value: "activity-feed",
          label: "Activity feed",
          content: <LiveOperationsActivityFeedTab />,
        },
        {
          value: "alerts-and-actions",
          label: "Alerts & actions",
          content: <LiveOperationsAlertsAndActionsTab />,
        },
      ]}
    />
  );
};

export default LiveOperations;

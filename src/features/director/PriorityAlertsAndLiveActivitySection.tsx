// IMPORTS
import CardGrid from "@/components/common/CardGrid";
import PageSection from "@/components/common/PageSection";

import LiveActivity from "./LiveActivity";
import PriorityAlerts from "./PriorityAlerts";

// CMP CMP CMP
const PriorityAlertsAndLiveActivitySection = () => {
  // VARS

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <PageSection
      title="Priority alerts & live activity"
      description="what needs a director now, and what just happened"
    >
      <CardGrid columns={2}>
        <PriorityAlerts />
        <LiveActivity />
      </CardGrid>
    </PageSection>
  );
};

export default PriorityAlertsAndLiveActivitySection;

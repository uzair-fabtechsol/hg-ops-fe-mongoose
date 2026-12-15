// IMPORTS
import { TriangleAlert } from "lucide-react";

import ItemsList from "@/components/common/ItemsList";
import SectionCard from "@/components/common/SectionCard";
import { Button } from "@/components/ui/button";
import { PRIORITY_ALERTS } from "@/dummy-data/director/priorityAlertsAndLiveActivity";

// CMP CMP CMP
const PriorityAlerts = () => {
  // VARS

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <SectionCard
      title="Priority alerts"
      icon={TriangleAlert}
      action={
        <Button to="?tab=alerts-and-actions" variant="link" size="xs">
          All alerts
        </Button>
      }
    >
      <ItemsList items={PRIORITY_ALERTS} />
    </SectionCard>
  );
};

export default PriorityAlerts;

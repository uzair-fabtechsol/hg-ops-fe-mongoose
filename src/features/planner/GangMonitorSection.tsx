// IMPORTS
import { Users } from "lucide-react";

import ItemsList from "@/components/common/ItemsList";
import SectionCard from "@/components/common/SectionCard";
import { Button } from "@/components/ui/button";
import { GANG_MONITOR } from "@/dummy-data/planner/gangMonitor";

// CMP CMP CMP
const GangMonitorSection = () => {
  // VARS

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <SectionCard
      title="Gang monitor"
      icon={Users}
      action={
        <Button to="?tab=gangs-and-pairings" variant="link" size="xs">
          Gangs & pairings
        </Button>
      }
    >
      <ItemsList items={GANG_MONITOR} />
    </SectionCard>
  );
};

export default GangMonitorSection;

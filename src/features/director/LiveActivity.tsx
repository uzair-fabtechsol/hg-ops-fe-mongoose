// IMPORTS
import { Activity } from "lucide-react";

import ItemsList from "@/components/common/ItemsList";
import SectionCard from "@/components/common/SectionCard";
import { Button } from "@/components/ui/button";
import { LIVE_ACTIVITY } from "@/dummy-data/director/priorityAlertsAndLiveActivity";

// CMP CMP CMP
const LiveActivity = () => {
  // VARS

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <SectionCard
      title="Live activity"
      icon={Activity}
      action={
        <Button to="?tab=activity-feed" variant="link" size="xs">
          Activity feed
        </Button>
      }
    >
      <ItemsList items={LIVE_ACTIVITY} />
    </SectionCard>
  );
};

export default LiveActivity;

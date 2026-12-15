// IMPORTS
import { CircleAlert, TriangleAlert } from "lucide-react";

import SectionCard from "@/components/common/SectionCard";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { WALLBOARD_ALERTS } from "@/dummy-data/wallboard/wallboard";

// CMP CMP CMP
const WallboardPriorityAlerts = () => {
  // VARS
  const criticalCount = WALLBOARD_ALERTS.filter(
    ({ tone }) => tone === "danger",
  ).length;

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <SectionCard
      title="Priority alerts"
      icon={TriangleAlert}
      action={
        <span className="text-muted-foreground">
          {WALLBOARD_ALERTS.length} open · {criticalCount} critical
        </span>
      }
    >
      <div className="flex flex-col gap-3">
        {WALLBOARD_ALERTS.map(({ id, title, description, tone }) => (
          <Alert
            key={id}
            variant={tone === "danger" ? "destructive" : "warning"}
          >
            {tone === "danger" ? <CircleAlert /> : <TriangleAlert />}
            <AlertTitle className="font-bold">{title}</AlertTitle>
            <AlertDescription>{description}</AlertDescription>
          </Alert>
        ))}
      </div>
    </SectionCard>
  );
};

export default WallboardPriorityAlerts;

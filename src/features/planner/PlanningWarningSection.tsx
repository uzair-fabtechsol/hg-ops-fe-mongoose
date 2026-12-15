// IMPORTS
import { TriangleAlert } from "lucide-react";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { OVER_FULL_DAY_WARNINGS } from "@/dummy-data/planner/planningWarnings";

// CMP CMP CMP
const PlanningWarningSection = () => {
  // VARS

  // FUNCTIONS

  // JSX JSX JSX
  // Nothing is shown when no gang day is over its limit
  if (OVER_FULL_DAY_WARNINGS.length === 0) return null;

  return (
    <Alert variant="warning">
      <TriangleAlert />
      <AlertDescription>
        <b>Over a full day:</b> {OVER_FULL_DAY_WARNINGS.join(", ")}. Warning
        only. You can still allocate, it never blocks.
      </AlertDescription>
    </Alert>
  );
};

export default PlanningWarningSection;

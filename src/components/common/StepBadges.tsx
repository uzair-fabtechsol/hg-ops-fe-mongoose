// IMPORTS
import { Badge } from "@/components/ui/badge";

// TYPES
type StepBadgesProps = {
  steps: string[];
  // Index of the step that is happening now. Steps before it are done.
  current: number;
};

// Row of numbered steps for a flow: done steps are green, the current one is filled
// CMP CMP CMP
const StepBadges = ({ steps, current }: StepBadgesProps) => {
  // VARS

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <div className="flex flex-wrap gap-2">
      {steps.map((step, index) => {
        let variant: "success" | "default" | "outline" = "outline";

        if (index < current) variant = "success";
        else if (index === current) variant = "default";

        return (
          <Badge key={step} variant={variant}>
            {index + 1} {step}
          </Badge>
        );
      })}
    </div>
  );
};

export default StepBadges;

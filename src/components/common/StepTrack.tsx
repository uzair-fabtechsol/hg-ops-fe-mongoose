// IMPORTS
import { Check } from "lucide-react";

import AppIcon from "@/components/common/AppIcon";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import type { StepTrackProps } from "@/types/ui";

// The numbered steps of a flow on one line: done steps are ticked, the current one is outlined
// NOTE: a current step past the last one shows every step as done
// CMP
const StepTrack = ({ steps, currentStep }: StepTrackProps) => {
  // VARS

  // FUNCTIONS

  // JSX
  return (
    // NOTE: scrolls sideways on a narrow screen. The padding leaves room for the ring of the current step.
    <ol className="-m-1 flex items-center overflow-x-auto p-1">
      {steps.map((step, index) => {
        const isDone = index < currentStep;
        const isCurrent = index === currentStep;
        const isLast = index === steps.length - 1;

        return (
          <li
            key={step}
            aria-current={isCurrent ? "step" : undefined}
            // Every step but the last takes an equal share, which its line fills
            className={cn("flex items-center gap-3", !isLast && "flex-1")}
          >
            <span
              className={cn(
                "flex size-9 shrink-0 items-center justify-center rounded-full border-2 text-sm font-semibold transition-colors",
                isDone && "border-primary bg-primary text-primary-foreground",
                isCurrent &&
                  "border-primary text-primary-light ring-4 ring-primary/20",
                !isDone && !isCurrent && "text-muted-foreground",
              )}
            >
              {isDone ? <AppIcon icon={Check} inheritColor /> : index + 1}
            </span>
            <span
              className={cn(
                "text-sm font-medium whitespace-nowrap",
                !isDone && !isCurrent && "text-muted-foreground",
              )}
            >
              {step}
            </span>
            {!isLast && (
              <Separator
                className={cn(
                  "mr-3 min-w-4 flex-1 data-horizontal:h-0.5 data-horizontal:w-auto",
                  isDone && "bg-primary",
                )}
              />
            )}
          </li>
        );
      })}
    </ol>
  );
};

export default StepTrack;

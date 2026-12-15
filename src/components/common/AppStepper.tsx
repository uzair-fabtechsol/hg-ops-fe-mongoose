// IMPORTS
import { Check, ChevronLeft, ChevronRight } from "lucide-react";

import AppButton from "@/components/common/AppButton";
import AppIcon from "@/components/common/AppIcon";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import type { AppStepperProps } from "@/types/ui";

// The stepper of the whole app: the steps, the body of the current step, and the buttons to move between them. It holds no state, the parent decides everything.
// CMP
const AppStepper = ({
  steps,
  currentStep,
  isPreviousDisabled,
  isNextDisabled,
  onPrevious,
  onNext,
  children,
}: AppStepperProps) => {
  // VARS

  // FUNCTIONS

  // JSX
  return (
    // NOTE: takes only the height that is left, so the steps and the buttons always stay on screen
    <div className="flex min-h-0 grow basis-0 flex-col gap-4">
      <ol className="flex items-center">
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
                    "mr-3 flex-1 data-horizontal:h-0.5 data-horizontal:w-auto",
                    isDone && "bg-primary",
                  )}
                />
              )}
            </li>
          );
        })}
      </ol>

      {/* Scrolls only when a step is taller than the screen allows. The padding leaves room for the rings of cards and fields. */}
      <div className="-m-1 min-h-0 grow overflow-y-auto p-1">{children}</div>

      <div className="flex justify-between gap-2">
        <AppButton
          variant="outline"
          leftIcon={<AppIcon icon={ChevronLeft} inheritColor />}
          disabled={isPreviousDisabled}
          onClick={onPrevious}
        >
          Prev
        </AppButton>
        <AppButton
          rightIcon={<AppIcon icon={ChevronRight} inheritColor />}
          disabled={isNextDisabled}
          onClick={onNext}
        >
          Next
        </AppButton>
      </div>
    </div>
  );
};

export default AppStepper;

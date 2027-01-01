// IMPORTS
import { ChevronLeft, ChevronRight } from "lucide-react";

import AppButton from "@/components/common/AppButton";
import AppIcon from "@/components/common/AppIcon";
import StepTrack from "@/components/common/StepTrack";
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
      <StepTrack steps={steps} currentStep={currentStep} />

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

// IMPORTS
import StepTrack from "@/components/common/StepTrack";
import {
  VARIATION_NEXT_STEP_HINTS,
  VARIATION_STEPS,
} from "@/constants/jobVisit";
import type { VariationProgressProps } from "@/types/planner";

// How far a variation has got, with what the planner does next
// NOTE: not for a rejected variation, which has left these steps
// CMP
const VariationProgress = ({ variation }: VariationProgressProps) => {
  // VARS
  const { status, pdf, totalPriceInPence, requiresNewVisit } = variation;
  // The leader has raised it, so the first step is always done
  let currentStep = pdf ? 3 : 2;

  if (status === "submittedInConnect") currentStep = 4;
  // NOTE: without a price it cannot go further, even when already submitted
  if (typeof totalPriceInPence !== "number") currentStep = 1;
  // NOTE: once approved only the new visit step is left, until the planner has chosen
  if (status === "approved") {
    const isDecided = typeof requiresNewVisit === "boolean";
    currentStep = VARIATION_STEPS.length - (isDecided ? 0 : 1);
  }

  const hint = VARIATION_NEXT_STEP_HINTS[currentStep];

  // FUNCTIONS

  // JSX
  return (
    <div className="flex flex-col gap-3 rounded-sm border bg-muted/40 p-4">
      <StepTrack steps={VARIATION_STEPS} currentStep={currentStep} />
      {hint && <p className="text-sm text-muted-foreground">{hint}</p>}
    </div>
  );
};

export default VariationProgress;

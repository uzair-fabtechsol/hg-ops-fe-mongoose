// IMPORTS
import { HardHat } from "lucide-react";

import SectionCard from "@/components/common/SectionCard";
import StatusBadge from "@/components/common/StatusBadge";
import type { OperativeRiskAssessmentCardProps } from "@/types/operative";

// One risk assessment check copied onto the visit: the hazard, the question, the help text and its flags
// CMP
const OperativeRiskAssessmentCard = ({
  riskAssessment,
}: OperativeRiskAssessmentCardProps) => {
  // VARS
  const { hazardTitle, questionText, helpText, isCritical, isPhotoRequired } =
    riskAssessment;

  // FUNCTIONS

  // JSX
  return (
    <SectionCard title={hazardTitle} icon={HardHat}>
      <div className="flex flex-col gap-3">
        {/* Keeps the line breaks the user typed, and wraps a very long word */}
        <p className="font-medium wrap-anywhere whitespace-pre-line">
          {questionText}
        </p>
        {helpText && (
          <p className="text-muted-foreground wrap-anywhere whitespace-pre-line">
            {helpText}
          </p>
        )}
        <div className="flex flex-wrap gap-2">
          {isCritical && <StatusBadge label="Critical" tone="danger" />}
          {isPhotoRequired && <StatusBadge label="Photo" tone="neutral" />}
        </div>
      </div>
    </SectionCard>
  );
};

export default OperativeRiskAssessmentCard;

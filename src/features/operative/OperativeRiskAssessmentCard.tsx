// IMPORTS
import { HardHat, PencilLine, Trash2 } from "lucide-react";

import AppButton from "@/components/common/AppButton";
import AppIcon from "@/components/common/AppIcon";
import SectionCard from "@/components/common/SectionCard";
import StatusBadge from "@/components/common/StatusBadge";
import type { OperativeRiskAssessmentCardProps } from "@/types/operative";

// One risk assessment check copied onto the visit: the hazard, the question, its flags and the leader's answer
// CMP
const OperativeRiskAssessmentCard = ({
  riskAssessment,
  onAnswer,
  onEdit,
  onDelete,
}: OperativeRiskAssessmentCardProps) => {
  // VARS
  const {
    hazardTitle,
    questionText,
    helpText,
    isCritical,
    isPhotoRequired,
    answer,
    photos,
  } = riskAssessment;

  // FUNCTIONS

  // JSX
  return (
    <SectionCard
      title={hazardTitle}
      icon={HardHat}
      action={
        <StatusBadge
          label={answer ? (answer === "yes" ? "Yes" : "No") : "Not answered"}
          tone={
            answer === "yes"
              ? "success"
              : answer === "no"
                ? "danger"
                : "neutral"
          }
        />
      }
      footer={
        (onAnswer || onEdit || onDelete) && (
          <div className="flex flex-wrap gap-2">
            {onAnswer && (
              <AppButton
                variant="outline"
                leftIcon={<AppIcon icon={PencilLine} inheritColor />}
                onClick={() => onAnswer(riskAssessment)}
              >
                {answer ? "Change answer" : "Answer"}
              </AppButton>
            )}
            {onEdit && (
              <AppButton
                variant="outline"
                onClick={() => onEdit(riskAssessment)}
              >
                Edit
              </AppButton>
            )}
            {onDelete && (
              <AppButton
                variant="outline"
                leftIcon={<AppIcon icon={Trash2} inheritColor />}
                onClick={() => onDelete(riskAssessment)}
              >
                Delete
              </AppButton>
            )}
          </div>
        )
      }
    >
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
          {photos.length > 0 && (
            <StatusBadge label={`${photos.length} photo(s)`} tone="neutral" />
          )}
        </div>
        {/* NOTE: the photos are presigned URLs that expire after 5 minutes, so they are only shown, never stored */}
        {photos.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {photos.map((photo, index) => (
              <a
                key={photo}
                href={photo}
                target="_blank"
                rel="noopener noreferrer"
              >
                <img
                  src={photo}
                  alt={`${hazardTitle} photo ${index + 1}`}
                  loading="lazy"
                  className="size-20 rounded-md object-cover"
                />
              </a>
            ))}
          </div>
        )}
      </div>
    </SectionCard>
  );
};

export default OperativeRiskAssessmentCard;

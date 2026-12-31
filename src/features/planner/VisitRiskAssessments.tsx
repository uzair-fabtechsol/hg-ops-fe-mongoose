// IMPORTS
import StatusBadge from "@/components/common/StatusBadge";
import VisitPhotoGrid from "@/components/common/VisitPhotoGrid";
import type { VisitRiskAssessmentsProps } from "@/types/planner";
import { camelToTitleCase } from "@/utils/format";

// Every risk assessment question of the visit, with the gang leader's answer and photos
// CMP
const VisitRiskAssessments = ({
  riskAssessments,
}: VisitRiskAssessmentsProps) => {
  // VARS

  // FUNCTIONS

  // JSX
  if (riskAssessments.length === 0) {
    return (
      <p className="text-muted-foreground">This visit has no questions.</p>
    );
  }

  return (
    <ul className="flex flex-col gap-3">
      {riskAssessments.map(
        ({
          riskAssessmentId,
          hazardTitle,
          questionText,
          helpText,
          activityTypes,
          isCritical,
          isPhotoRequired,
          isCustom,
          answer,
          photos,
        }) => (
          <li
            key={riskAssessmentId}
            className="flex flex-col gap-2 rounded-sm border p-3"
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="font-semibold wrap-break-word">{hazardTitle}</p>
                <p className="wrap-break-word">{questionText}</p>
              </div>
              <StatusBadge
                label={answer ? camelToTitleCase(answer) : "Not answered"}
                tone={
                  answer === "yes"
                    ? "success"
                    : answer === "no"
                      ? "danger"
                      : "neutral"
                }
              />
            </div>
            {helpText && (
              <p className="text-muted-foreground wrap-break-word">
                {helpText}
              </p>
            )}
            <div className="flex flex-wrap gap-2">
              {isCritical && <StatusBadge label="Critical" tone="danger" />}
              {isPhotoRequired && (
                <StatusBadge label="Photo required" tone="neutral" />
              )}
              {isCustom && (
                <StatusBadge label="Added by the leader" tone="warning" />
              )}
              {activityTypes.map((type) => (
                <StatusBadge
                  key={type}
                  label={camelToTitleCase(type)}
                  tone="neutral"
                />
              ))}
            </div>
            {photos.length > 0 && (
              <VisitPhotoGrid
                photos={photos}
                title="Answer photo"
                emptyText=""
              />
            )}
          </li>
        ),
      )}
    </ul>
  );
};

export default VisitRiskAssessments;

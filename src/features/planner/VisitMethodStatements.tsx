// IMPORTS
import StatusBadge from "@/components/common/StatusBadge";
import type { VisitMethodStatementsProps } from "@/types/planner";
import { camelToTitleCase } from "@/utils/format";

// The method statement steps of the visit, in order
// CMP
const VisitMethodStatements = ({
  methodStatements,
}: VisitMethodStatementsProps) => {
  // VARS

  // FUNCTIONS

  // JSX
  if (methodStatements.length === 0) {
    return <p className="text-muted-foreground">This visit has no steps.</p>;
  }

  return (
    <ol className="flex flex-col gap-2">
      {methodStatements.map(
        (
          { methodStatementId, title, description, activityType, isCustom },
          index,
        ) => (
          <li key={methodStatementId} className="rounded-sm border p-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-semibold wrap-break-word">
                {index + 1}. {title}
              </span>
              {activityType && (
                <StatusBadge
                  label={camelToTitleCase(activityType)}
                  tone="neutral"
                />
              )}
              {isCustom && (
                <StatusBadge label="Added by the leader" tone="warning" />
              )}
            </div>
            {description && (
              <p className="text-muted-foreground wrap-break-word">
                {description}
              </p>
            )}
          </li>
        ),
      )}
    </ol>
  );
};

export default VisitMethodStatements;

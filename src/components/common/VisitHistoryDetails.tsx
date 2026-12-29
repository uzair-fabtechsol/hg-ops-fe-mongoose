// IMPORTS
import { ArrowRight } from "lucide-react";

import AppIcon from "@/components/common/AppIcon";
import VisitHistoryValue from "@/components/common/VisitHistoryValue";
import type { VisitHistoryDetailsProps } from "@/types/shared";
import { camelToTitleCase, formatDateTime } from "@/utils/format";
import { getHistoryLines, hasHistoryValue } from "@/utils/visitHistory";

// Under the sentence of one history entry: when, why and only what changed
// CMP
const VisitHistoryDetails = ({ entry }: VisitHistoryDetailsProps) => {
  // VARS
  const { byUserDetails, createdAt, reason } = entry;
  const lines = getHistoryLines(entry);
  const meta = [
    formatDateTime(createdAt),
    byUserDetails && camelToTitleCase(byUserDetails.role),
    byUserDetails?.employeeId,
  ]
    .filter(Boolean)
    .join(" · ");

  // FUNCTIONS

  // JSX
  return (
    <div className="flex flex-col gap-2">
      <p>{meta}</p>

      {(reason || lines.length > 0) && (
        <ul className="flex flex-col gap-2 rounded-md bg-muted/50 px-4 py-3 text-foreground">
          {reason && (
            <li className="wrap-break-word">
              <span className="text-muted-foreground">Reason: </span>
              {reason}
            </li>
          )}
          {lines.map(({ key, label, from, to }) => (
            <li
              key={key}
              className="flex flex-wrap items-start gap-x-2 gap-y-1"
            >
              <span className="text-muted-foreground">
                {label}
                {!hasHistoryValue(to) && " removed"}:
              </span>
              {hasHistoryValue(from) && (
                <span
                  className={
                    hasHistoryValue(to)
                      ? "text-muted-foreground line-through"
                      : undefined
                  }
                >
                  <VisitHistoryValue value={from} title={label} />
                </span>
              )}
              {hasHistoryValue(from) && hasHistoryValue(to) && (
                <AppIcon icon={ArrowRight} className="mt-0.5 size-4" />
              )}
              {hasHistoryValue(to) && (
                <VisitHistoryValue value={to} title={label} />
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default VisitHistoryDetails;

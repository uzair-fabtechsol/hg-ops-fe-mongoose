// IMPORTS
import { useState } from "react";

import StatusBadge from "@/components/common/StatusBadge";
import type { VisitTimeSheetProps } from "@/types/planner";
import { formatDuration } from "@/utils/date";
import { camelToTitleCase, formatDateTime } from "@/utils/format";
import { getTimerStatus, getWorkedMilliseconds } from "@/utils/visitTimer";

// Each person's time on the visit, with every timer event
// CMP
const VisitTimeSheet = ({ timeSheets }: VisitTimeSheetProps) => {
  // VARS
  // A timer still running is counted up to when the page was opened
  const [now] = useState(() => Date.now());

  // FUNCTIONS

  // JSX
  if (timeSheets.length === 0) {
    return <p className="text-muted-foreground">No timer has been started.</p>;
  }

  return (
    <ul className="flex flex-col gap-3">
      {timeSheets.map((timeSheet, index) => (
        <li
          key={timeSheet.userDetails?._id ?? index}
          className="flex flex-col gap-2 rounded-sm border p-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-semibold">
              {timeSheet.userDetails?.fullName ?? "Unknown user"}
              {timeSheet.userDetails?.employeeId &&
                ` · ${timeSheet.userDetails.employeeId}`}
            </p>
            <div className="flex items-center gap-2">
              <span className="font-semibold">
                {formatDuration(getWorkedMilliseconds(timeSheet, now))}
              </span>
              <StatusBadge
                label={camelToTitleCase(getTimerStatus(timeSheet))}
                tone="neutral"
              />
            </div>
          </div>
          <p className="text-muted-foreground">
            Started{" "}
            {timeSheet.startedAt ? formatDateTime(timeSheet.startedAt) : "—"} ·
            Ended {timeSheet.endedAt ? formatDateTime(timeSheet.endedAt) : "—"}
          </p>
          <ul className="flex flex-col gap-1 border-l-2 pl-3 text-sm">
            {timeSheet.events.map(
              ({ type, occurredAt, reason, byUserDetails }) => (
                <li key={`${type}-${occurredAt}`} className="wrap-break-word">
                  <b>{camelToTitleCase(type)}</b> · {formatDateTime(occurredAt)}
                  {byUserDetails && ` · by ${byUserDetails.fullName}`}
                  {reason && ` · ${reason}`}
                </li>
              ),
            )}
          </ul>
        </li>
      ))}
    </ul>
  );
};

export default VisitTimeSheet;

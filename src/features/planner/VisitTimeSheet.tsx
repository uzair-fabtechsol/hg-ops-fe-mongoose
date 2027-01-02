// IMPORTS
import { Pencil } from "lucide-react";
import { useState } from "react";

import AppButton from "@/components/common/AppButton";
import AppIcon from "@/components/common/AppIcon";
import StatusBadge from "@/components/common/StatusBadge";
import VisitTimeCorrections from "@/components/common/VisitTimeCorrections";
import {
  VISIT_TIMER_EVENT_CLASSES,
  VISIT_TIMER_EVENT_LABELS,
  VISIT_TIMER_STATUS_BADGES,
} from "@/constants/operativeJob";
import type { VisitTimeSheetProps } from "@/types/planner";
import { formatClockTime, formatDuration } from "@/utils/date";
import {
  formatDate,
  formatDateTime,
  formatExactMoney,
  penceToPounds,
} from "@/utils/format";
import { getTimerStatus, getWorkedMilliseconds } from "@/utils/visitTimer";

// Each person's time on the visit, with every timer event
// CMP
const VisitTimeSheet = ({
  timeSheets,
  onEdit,
  totalCostInPence,
}: VisitTimeSheetProps) => {
  // VARS
  // A timer still running is counted up to when the page was opened
  const [now] = useState(() => Date.now());
  const showsCost = totalCostInPence !== undefined;
  // NOTE: on a completed visit the server sends no cost only for a person without an hourly rate
  const hasUncosted = timeSheets.some(
    ({ labourCostInPence }) => typeof labourCostInPence !== "number",
  );

  // FUNCTIONS

  // JSX
  if (timeSheets.length === 0) {
    return <p className="text-muted-foreground">No timer has been started.</p>;
  }

  const list = (
    <ul className="flex flex-col gap-4">
      {timeSheets.map((timeSheet, index) => {
        const { userDetails, startedAt, events, labourCostInPence } = timeSheet;
        const badge = VISIT_TIMER_STATUS_BADGES[getTimerStatus(timeSheet)];
        const day = startedAt ? formatDate(startedAt) : null;
        // NOTE: the leader usually records every event, so one name for all is shown once
        const recorders = new Set(
          events.map(({ byUserDetails }) => byUserDetails?.fullName),
        );
        const [onlyRecorder] = recorders.size === 1 ? recorders : [];

        return (
          <li
            key={userDetails?._id ?? index}
            className="overflow-hidden rounded-md border"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 bg-muted/40 px-4 py-3">
              <div className="min-w-0">
                <p className="flex flex-wrap items-center gap-2 font-semibold">
                  {userDetails?.fullName ?? "Unknown user"}
                  <StatusBadge label={badge.label} tone={badge.tone} />
                </p>
                <p className="text-xs text-muted-foreground">
                  {[userDetails?.employeeId, day].filter(Boolean).join(" · ")}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-lg font-bold tabular-nums">
                  {formatDuration(getWorkedMilliseconds(timeSheet, now))}
                </span>
                {showsCost && (
                  <span className="text-sm text-muted-foreground tabular-nums">
                    {typeof labourCostInPence === "number"
                      ? formatExactMoney(penceToPounds(labourCostInPence))
                      : "No hourly rate"}
                  </span>
                )}
                {onEdit && userDetails && startedAt && (
                  <AppButton
                    size="sm"
                    variant="outline"
                    leftIcon={<AppIcon icon={Pencil} inheritColor />}
                    onClick={() => onEdit(userDetails._id)}
                  >
                    Edit
                  </AppButton>
                )}
              </div>
            </div>

            <ul className="divide-y text-sm">
              {events.map(({ type, occurredAt, reason, byUserDetails }) => (
                <li
                  key={`${type}-${occurredAt}`}
                  className="flex flex-wrap items-center gap-x-3 gap-y-1 px-4 py-2.5"
                >
                  <span
                    className={`w-20 rounded-sm py-0.5 text-center text-xs font-semibold ${VISIT_TIMER_EVENT_CLASSES[type]}`}
                  >
                    {VISIT_TIMER_EVENT_LABELS[type]}
                  </span>
                  <span className="tabular-nums">
                    {formatDate(occurredAt) === day
                      ? formatClockTime(new Date(occurredAt))
                      : formatDateTime(occurredAt)}
                  </span>
                  {reason && (
                    <span className="min-w-0 wrap-break-word text-muted-foreground">
                      {reason}
                    </span>
                  )}
                  {!onlyRecorder && byUserDetails && (
                    <span className="ml-auto text-xs text-muted-foreground">
                      by {byUserDetails.fullName}
                    </span>
                  )}
                </li>
              ))}
            </ul>

            {onlyRecorder && (
              <p className="border-t px-4 py-2.5 text-xs text-muted-foreground">
                Recorded by {onlyRecorder}
              </p>
            )}

            <VisitTimeCorrections corrections={timeSheet.corrections} />
          </li>
        );
      })}
    </ul>
  );

  if (!showsCost) return list;

  return (
    <div className="flex flex-col gap-3">
      {list}
      <p className="text-right font-semibold">
        Total labour cost: {formatExactMoney(penceToPounds(totalCostInPence))}
        {hasUncosted && " (people without an hourly rate are not included)"}
      </p>
    </div>
  );
};

export default VisitTimeSheet;

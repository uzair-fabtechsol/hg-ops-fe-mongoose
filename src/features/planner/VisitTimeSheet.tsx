// IMPORTS
import { Pencil } from "lucide-react";
import { useState } from "react";

import AppButton from "@/components/common/AppButton";
import AppIcon from "@/components/common/AppIcon";
import StatusBadge from "@/components/common/StatusBadge";
import {
  VISIT_TIMER_EVENT_CLASSES,
  VISIT_TIMER_EVENT_LABELS,
  VISIT_TIMER_STATUS_BADGES,
} from "@/constants/operativeJob";
import type { VisitTimeSheetProps } from "@/types/planner";
import { formatClockTime, formatDuration } from "@/utils/date";
import { formatDate, formatDateTime } from "@/utils/format";
import { getTimerStatus, getWorkedMilliseconds } from "@/utils/visitTimer";

// Each person's time on the visit, with every timer event
// CMP
const VisitTimeSheet = ({ timeSheets, onEdit }: VisitTimeSheetProps) => {
  // VARS
  // A timer still running is counted up to when the page was opened
  const [now] = useState(() => Date.now());

  // FUNCTIONS

  // JSX
  if (timeSheets.length === 0) {
    return <p className="text-muted-foreground">No timer has been started.</p>;
  }

  return (
    <ul className="flex flex-col gap-4">
      {timeSheets.map((timeSheet, index) => {
        const { userDetails, startedAt, events } = timeSheet;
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

            {/* NOTE: closed until asked for, as the times above are the ones that count */}
            {timeSheet.corrections?.length > 0 && (
              <details className="border-t text-sm">
                <summary className="cursor-pointer px-4 py-2.5 text-xs font-semibold text-muted-foreground">
                  Corrections ({timeSheet.corrections.length})
                </summary>
                <ul className="divide-y border-t">
                  {timeSheet.corrections.map((correction) => (
                    <li
                      key={correction.correctedAt}
                      className="flex flex-col gap-2 px-4 py-3"
                    >
                      {[
                        {
                          type: "start" as const,
                          from: correction.previousStartedAt,
                          to: correction.startedAt,
                        },
                        {
                          type: "end" as const,
                          from: correction.previousEndedAt,
                          to: correction.endedAt,
                        },
                      ].map(
                        ({ type, from, to }) =>
                          from &&
                          to && (
                            <p
                              key={type}
                              className="flex flex-wrap items-center gap-x-3 gap-y-1 tabular-nums"
                            >
                              <span
                                className={`w-20 rounded-sm py-0.5 text-center text-xs font-semibold ${VISIT_TIMER_EVENT_CLASSES[type]}`}
                              >
                                {VISIT_TIMER_EVENT_LABELS[type]}
                              </span>
                              <span className="text-muted-foreground line-through">
                                {formatClockTime(new Date(from))}
                              </span>
                              <span>→</span>
                              <span className="font-semibold">
                                {formatClockTime(new Date(to))}
                              </span>
                            </p>
                          ),
                      )}
                      <p className="wrap-break-word">{correction.reason}</p>
                      <p className="text-xs text-muted-foreground">
                        {correction.byUserDetails &&
                          `${correction.byUserDetails.fullName} · `}
                        {formatDateTime(correction.correctedAt)}
                      </p>
                    </li>
                  ))}
                </ul>
              </details>
            )}
          </li>
        );
      })}
    </ul>
  );
};

export default VisitTimeSheet;

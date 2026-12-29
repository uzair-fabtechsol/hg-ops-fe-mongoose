// IMPORTS
import { ClipboardList } from "lucide-react";

import SectionCard from "@/components/common/SectionCard";
import StatusBadge from "@/components/common/StatusBadge";
import VisitTimeCorrections from "@/components/common/VisitTimeCorrections";
import {
  VISIT_TIMER_EVENT_CLASSES,
  VISIT_TIMER_EVENT_LABELS,
  VISIT_TIMER_STATUS_BADGES,
} from "@/constants/operativeJob";
import { EMPTY_VALUE } from "@/constants/ui";
import type { VisitTimeSheetCardProps } from "@/types/operative";
import { formatClockTime, formatVisitClock } from "@/utils/date";
import { getTimerStatus, getWorkedMilliseconds } from "@/utils/visitTimer";

// CONSTANTS
const UNKNOWN_USER = "Unknown user";

// The time sheet of the visit: for each person the time on site and every start, pause, resume and stop the server recorded
// CMP
const VisitTimeSheetCard = ({ visit, now }: VisitTimeSheetCardProps) => {
  // VARS
  // NOTE: a visit saved before the timers existed has no visitTimeSheet, so it counts as empty
  const timeSheets = visit?.visitTimeSheet ?? [];

  // FUNCTIONS

  // JSX
  return (
    <SectionCard title="Visit time sheet" icon={ClipboardList}>
      {timeSheets.length === 0 && (
        <p className="text-muted-foreground">
          No timers have been started yet.
        </p>
      )}

      <div className="flex flex-col gap-4">
        {timeSheets.map((timeSheet) => {
          const badge = VISIT_TIMER_STATUS_BADGES[getTimerStatus(timeSheet)];

          return (
            <div
              key={timeSheet.userDetails?._id}
              className="flex flex-col gap-3 rounded-md border p-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="font-semibold">
                    {timeSheet.userDetails?.fullName ?? UNKNOWN_USER}
                  </span>
                  <StatusBadge label={badge.label} tone={badge.tone} />
                </div>
                <span className="font-mono text-lg font-bold tabular-nums">
                  {formatVisitClock(
                    getWorkedMilliseconds(timeSheet, now.getTime()),
                  )}
                </span>
              </div>

              <dl className="grid grid-cols-2 gap-x-6 gap-y-2">
                {[
                  { label: "Started", value: timeSheet.startedAt },
                  { label: "Ended", value: timeSheet.endedAt },
                ].map(({ label, value }) => (
                  <div key={label}>
                    <dt className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                      {label}
                    </dt>
                    <dd className="font-medium tabular-nums">
                      {value
                        ? formatClockTime(new Date(value), true)
                        : EMPTY_VALUE}
                    </dd>
                  </div>
                ))}
              </dl>

              <ul className="divide-y rounded-sm border text-sm">
                {timeSheet.events.map((event) => (
                  <li
                    key={`${event.type}-${event.recordedAt}`}
                    className="flex flex-wrap items-center gap-x-3 gap-y-1 px-3 py-2"
                  >
                    <span
                      className={`w-20 rounded-sm px-2 py-0.5 text-center text-xs font-semibold ${VISIT_TIMER_EVENT_CLASSES[event.type]}`}
                    >
                      {VISIT_TIMER_EVENT_LABELS[event.type]}
                    </span>
                    <span className="font-mono tabular-nums">
                      {formatClockTime(new Date(event.occurredAt), true)}
                    </span>
                    {event.reason && (
                      <span className="text-muted-foreground">
                        {event.reason}
                      </span>
                    )}
                    <span className="ml-auto text-xs text-muted-foreground">
                      by {event.byUserDetails?.fullName ?? UNKNOWN_USER}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="rounded-sm border empty:hidden [&>details]:border-t-0">
                <VisitTimeCorrections corrections={timeSheet.corrections} />
              </div>
            </div>
          );
        })}
      </div>
    </SectionCard>
  );
};

export default VisitTimeSheetCard;

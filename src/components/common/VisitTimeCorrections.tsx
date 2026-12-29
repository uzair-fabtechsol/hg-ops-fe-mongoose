// IMPORTS
import {
  VISIT_TIMER_EVENT_CLASSES,
  VISIT_TIMER_EVENT_LABELS,
} from "@/constants/operativeJob";
import type { VisitTimeCorrectionsProps } from "@/types/shared";
import { formatClockTime } from "@/utils/date";
import { formatDateTime } from "@/utils/format";

// The planner's changes of one person's times, closed until asked for
// CMP
const VisitTimeCorrections = ({ corrections }: VisitTimeCorrectionsProps) => {
  // VARS

  // FUNCTIONS

  // JSX
  // NOTE: a visit saved before corrections existed may have no list
  if (!corrections?.length) return null;

  return (
    <details className="border-t text-sm">
      <summary className="cursor-pointer px-4 py-2.5 text-xs font-semibold text-muted-foreground">
        Corrections ({corrections.length})
      </summary>
      <ul className="divide-y border-t">
        {corrections.map((correction) => (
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
  );
};

export default VisitTimeCorrections;

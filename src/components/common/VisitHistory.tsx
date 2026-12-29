// IMPORTS
import { useState } from "react";

import AppLoader from "@/components/common/AppLoader";
import AppPagination from "@/components/common/AppPagination";
import Timeline from "@/components/common/Timeline";
import VisitHistoryValue from "@/components/common/VisitHistoryValue";
import {
  VISIT_HISTORY_ACTIONS,
  VISIT_HISTORY_PER_PAGE,
} from "@/constants/visitHistory";
import { useGetJobVisitHistories } from "@/hooks/useJobVisitHook";
import type { JobVisitHistoryEntry } from "@/response-types/jobVisitResponseType";
import type { VisitHistoryProps } from "@/types/shared";
import type { TimelineItem } from "@/types/ui";
import { formatDateTime } from "@/utils/format";
import { getHistoryChangeLabel, getHistoryValue } from "@/utils/visitHistory";

// HELPER FUNCTIONS
// One entry as a timeline event: who did it, when, why, and each value before and after
const toTimelineItem = ({
  action,
  changes,
  reason,
  byUserDetails,
  createdAt,
}: JobVisitHistoryEntry): TimelineItem => ({
  title: VISIT_HISTORY_ACTIONS[action].label,
  tone: VISIT_HISTORY_ACTIONS[action].tone,
  description: (
    <div className="flex flex-col gap-2">
      <span>
        {byUserDetails?.fullName ?? "A deleted user"} ·{" "}
        {formatDateTime(createdAt)}
      </span>
      {reason && <span className="wrap-break-word">Reason: {reason}</span>}
      {changes.map((change, index) => {
        const label = getHistoryChangeLabel(change);
        const from = change.from ?? null;
        const to = change.to ?? null;
        const sides = [
          { heading: to === null ? "Removed" : "Before", value: from },
          { heading: from === null ? "Added" : "After", value: to },
        ].filter(({ value }) => value !== null);

        return (
          <div
            key={`${change.field}-${change.itemId}-${index}`}
            className="flex flex-col gap-1 rounded-md border px-3 py-2 text-foreground"
          >
            <p className="font-medium wrap-break-word">{label}</p>
            {sides.map(({ heading, value }) => (
              <div key={heading} className="flex gap-3">
                <span className="w-16 shrink-0 text-muted-foreground">
                  {heading}
                </span>
                <VisitHistoryValue
                  value={getHistoryValue(change.field, value)}
                  title={label}
                />
              </div>
            ))}
          </div>
        );
      })}
    </div>
  ),
});

// What happened on a visit, newest first, page by page
// CMP
const VisitHistory = ({ visitId }: VisitHistoryProps) => {
  // VARS
  const [page, setPage] = useState(1);
  const { data, isPending, isPlaceholderData } = useGetJobVisitHistories(
    visitId,
    { page, limit: VISIT_HISTORY_PER_PAGE },
  );
  const histories = data?.data.jobVisitHistories;
  const pageCount = data?.data.pagination.totalPages ?? 1;

  // FUNCTIONS

  // JSX
  if (isPending) return <AppLoader />;

  if (!histories) {
    return (
      <p className="text-muted-foreground">The history could not be loaded.</p>
    );
  }

  if (histories.length === 0 && page === 1) {
    return (
      <p className="text-muted-foreground">No history has been recorded.</p>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <Timeline items={histories.map(toTimelineItem)} />
      {pageCount > 1 && (
        <AppPagination
          page={page}
          pageCount={pageCount}
          onPageChange={setPage}
          isDisabled={isPlaceholderData}
        />
      )}
    </div>
  );
};

export default VisitHistory;

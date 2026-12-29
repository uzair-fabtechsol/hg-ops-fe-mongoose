// IMPORTS
import { useState } from "react";

import AppLoader from "@/components/common/AppLoader";
import AppPagination from "@/components/common/AppPagination";
import VisitHistoryEntry from "@/components/common/VisitHistoryEntry";
import { VISIT_HISTORY_PER_PAGE } from "@/constants/visitHistory";
import { useGetJobVisitHistories } from "@/hooks/useJobVisitHook";
import type { VisitHistoryProps } from "@/types/shared";

// What happened on a visit, oldest first, page by page
// CMP
const VisitHistory = ({ visitId }: VisitHistoryProps) => {
  // VARS
  const [page, setPage] = useState(1);
  const { data, isPending, isPlaceholderData } = useGetJobVisitHistories(
    visitId,
    { page, limit: VISIT_HISTORY_PER_PAGE, sortOrder: "asc" },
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
      <ol className="flex flex-col gap-4">
        {histories.map((entry) => (
          <VisitHistoryEntry key={entry._id} entry={entry} />
        ))}
      </ol>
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

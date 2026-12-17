// IMPORTS
import { CloudOff } from "lucide-react";
import { useState } from "react";

import AppButton from "@/components/common/AppButton";
import AppLoader from "@/components/common/AppLoader";
import AppTable from "@/components/common/AppTable";
import EmptyState from "@/components/common/EmptyState";
import { JOB_VISIT_COLUMNS, JOB_VISITS_PER_PAGE } from "@/constants/jobVisit";
import { useGetJobVisits } from "@/hooks/useJobVisitHook";
import type { JobVisitsTableProps } from "@/types/planner";

// The visits of one job, newest visit date first
// CMP
const JobVisitsTable = ({ jobId }: JobVisitsTableProps) => {
  // VARS
  const [page, setPage] = useState(1);
  const { data, isPending, isError, isPlaceholderData, refetch } =
    useGetJobVisits({
      jobId,
      page,
      limit: JOB_VISITS_PER_PAGE,
      sortBy: "visitDate",
      sortOrder: "desc",
    });

  // FUNCTIONS

  // JSX
  if (isPending) return <AppLoader />;

  if (isError) {
    return (
      <EmptyState
        icon={CloudOff}
        title="The job visits could not be loaded"
        description="Check your connection and try again."
        action={<AppButton onClick={() => refetch()}>Retry</AppButton>}
      />
    );
  }

  if (data.data.pagination.totalDocuments === 0) {
    return <p className="text-muted-foreground">No visits have been planned</p>;
  }

  return (
    <AppTable
      columns={JOB_VISIT_COLUMNS}
      data={data.data.jobVisits}
      serverPagination={{
        page,
        pageSize: JOB_VISITS_PER_PAGE,
        totalCount: data.data.pagination.totalDocuments,
        onPageChange: setPage,
        isLoading: isPlaceholderData,
      }}
    />
  );
};

export default JobVisitsTable;

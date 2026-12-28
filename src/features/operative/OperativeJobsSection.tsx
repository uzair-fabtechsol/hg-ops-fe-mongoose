// IMPORTS
import AppLoader from "@/components/common/AppLoader";
import AppPagination from "@/components/common/AppPagination";
import type { OperativeJobsSectionProps } from "@/types/operative";

import OperativeJobListCard from "./OperativeJobListCard";

// A paginated list of job cards
// CMP
const OperativeJobsSection = ({
  emptyText,
  jobs,
  page,
  pageCount,
  onPageChange,
  isLoading,
  isFetching,
}: OperativeJobsSectionProps) => {
  // VARS

  // FUNCTIONS

  // JSX
  if (isLoading) return <AppLoader />;

  return (
    <div className="flex flex-col gap-5">
      {jobs.length === 0 && (
        <p className="text-muted-foreground">{emptyText}</p>
      )}
      {jobs.map((job) => (
        <OperativeJobListCard key={job._id} job={job} />
      ))}

      {pageCount > 1 && (
        <AppPagination
          page={page}
          pageCount={pageCount}
          onPageChange={onPageChange}
          isDisabled={isFetching}
        />
      )}
    </div>
  );
};

export default OperativeJobsSection;

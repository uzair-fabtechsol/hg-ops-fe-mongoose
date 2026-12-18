// IMPORTS
import AppLoader from "@/components/common/AppLoader";
import AppPagination from "@/components/common/AppPagination";
import SectionCard from "@/components/common/SectionCard";
import type { OperativeJobsSectionProps } from "@/types/operative";

import OperativeJobListCard from "./OperativeJobListCard";

// A titled, paginated list of job cards
// CMP
const OperativeJobsSection = ({
  title,
  icon,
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
  return (
    <SectionCard title={title} icon={icon}>
      {isLoading ? (
        <AppLoader />
      ) : (
        <div className="flex flex-col gap-3">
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
      )}
    </SectionCard>
  );
};

export default OperativeJobsSection;

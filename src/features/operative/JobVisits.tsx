// IMPORTS
import { CalendarDays } from "lucide-react";
import { useState } from "react";

import AppLoader from "@/components/common/AppLoader";
import AppPagination from "@/components/common/AppPagination";
import PageFlexCol from "@/components/common/PageFlexCol";
import PageHeader from "@/components/common/PageHeader";
import SectionCard from "@/components/common/SectionCard";
import { JOB_VISITS_PER_PAGE } from "@/constants/jobVisit";
import { useGetJobVisits } from "@/hooks/useJobVisitHook";
import type { JobVisitsProps } from "@/types/operative";

import OperativeJobInfo from "./OperativeJobInfo";
import OperativeJobVisitCard from "./OperativeJobVisitCard";

// The visits of one job, newest first
// CMP
const JobVisits = ({ jobId }: JobVisitsProps) => {
  // VARS
  const [page, setPage] = useState(1);
  const {
    data: visitsResponse,
    isPending: isLoadingVisits,
    isFetching,
  } = useGetJobVisits({ jobId, page, limit: JOB_VISITS_PER_PAGE });
  const visits = visitsResponse?.data.jobVisits ?? [];
  const pagination = visitsResponse?.data.pagination;

  // FUNCTIONS

  // JSX
  return (
    <PageFlexCol backButton>
      <PageHeader
        pageHeading="Job visits"
        pageDescription="Press Open visit to see its work"
      />

      <OperativeJobInfo jobId={jobId} />

      <SectionCard title="Visits" icon={CalendarDays}>
        {isLoadingVisits ? (
          <AppLoader />
        ) : (
          <div className="flex flex-col gap-5">
            {visits.length === 0 && (
              <p className="text-muted-foreground">
                This job has no visits yet.
              </p>
            )}
            {visits.map((visit) => (
              <OperativeJobVisitCard
                key={visit._id}
                visit={visit}
                jobId={jobId}
              />
            ))}

            {(pagination?.totalPages ?? 1) > 1 && (
              <AppPagination
                page={pagination?.page ?? page}
                pageCount={pagination?.totalPages ?? 1}
                onPageChange={setPage}
                isDisabled={isFetching}
              />
            )}
          </div>
        )}
      </SectionCard>
    </PageFlexCol>
  );
};

export default JobVisits;

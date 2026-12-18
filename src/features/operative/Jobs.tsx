// IMPORTS
import { useState } from "react";
import { useSearchParams } from "react-router";

import AppLoader from "@/components/common/AppLoader";
import AppPagination from "@/components/common/AppPagination";
import PageFlexCol from "@/components/common/PageFlexCol";
import PageHeader from "@/components/common/PageHeader";
import { JOBS_PER_PAGE } from "@/constants/jobColumns";
import { OPERATIVE_JOBS } from "@/dummy-data/operative/jobs";
import { useGetJobs } from "@/hooks/useJobHook";

import JobWorkspace from "./JobWorkspace";
import OperativeJobListCard from "./OperativeJobListCard";

// CMP
const Jobs = () => {
  // VARS
  const [searchParams] = useSearchParams();
  const openJob = OPERATIVE_JOBS.find(
    ({ ref }) => ref === searchParams.get("job"),
  );
  const [page, setPage] = useState(1);
  const {
    data: jobsResponse,
    isPending: isLoadingJobs,
    isFetching,
  } = useGetJobs({ page, limit: JOBS_PER_PAGE });
  const jobs = jobsResponse?.data.jobs ?? [];
  const pagination = jobsResponse?.data.pagination;

  // FUNCTIONS

  // JSX
  // A job in the address opens that job, otherwise the list is shown
  if (openJob) return <JobWorkspace key={openJob.ref} job={openJob} />;

  return (
    <PageFlexCol>
      <PageHeader pageHeading="Jobs" pageDescription="All jobs" />

      {isLoadingJobs ? (
        <AppLoader />
      ) : (
        <>
          <div className="flex flex-col gap-3">
            {jobs.map((job) => (
              <OperativeJobListCard key={job._id} job={job} />
            ))}
          </div>

          <AppPagination
            page={pagination?.page ?? page}
            pageCount={pagination?.totalPages ?? 1}
            onPageChange={setPage}
            isDisabled={isFetching}
          />
        </>
      )}
    </PageFlexCol>
  );
};

export default Jobs;

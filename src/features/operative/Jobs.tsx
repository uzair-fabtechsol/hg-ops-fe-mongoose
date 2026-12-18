// IMPORTS
import { useState } from "react";
import { useSearchParams } from "react-router";

import AppLoader from "@/components/common/AppLoader";
import AppTable from "@/components/common/AppTable";
import PageFlexCol from "@/components/common/PageFlexCol";
import PageHeader from "@/components/common/PageHeader";
import { JOB_COLUMNS, JOBS_PER_PAGE } from "@/constants/jobColumns";
import { OPERATIVE_JOBS } from "@/dummy-data/operative/jobs";
import { useGetJobs } from "@/hooks/useJobHook";
import type { Job } from "@/response-types/jobResponseType";
import type { AppTableColumn } from "@/types/ui";

import JobWorkspace from "./JobWorkspace";
import OperativeJobActionsMenu from "./OperativeJobActionsMenu";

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
    isPlaceholderData: isLoadingPage,
  } = useGetJobs({ page, limit: JOBS_PER_PAGE });
  const jobs = jobsResponse?.data.jobs ?? [];
  const pagination = jobsResponse?.data.pagination;

  // FUNCTIONS
  const columns: AppTableColumn<Job>[] = [
    ...JOB_COLUMNS,
    {
      key: "actions",
      label: "Actions",
      align: "right",
      // NOTE: the table keys its rows by position, so the key here keeps one row's menu apart from another
      render: (job) => <OperativeJobActionsMenu key={job._id} job={job} />,
    },
  ];

  // JSX
  // A job in the address opens that job, otherwise the table is shown
  if (openJob) return <JobWorkspace key={openJob.ref} job={openJob} />;

  return (
    <PageFlexCol>
      <PageHeader pageHeading="Jobs" pageDescription="All jobs" />

      {isLoadingJobs ? (
        <AppLoader />
      ) : (
        <AppTable
          columns={columns}
          data={jobs}
          serverPagination={{
            page: pagination?.page ?? page,
            pageSize: JOBS_PER_PAGE,
            totalCount: pagination?.totalDocuments ?? 0,
            onPageChange: setPage,
            isLoading: isLoadingPage,
          }}
        />
      )}
    </PageFlexCol>
  );
};

export default Jobs;

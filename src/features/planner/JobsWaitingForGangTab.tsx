// IMPORTS
import { Briefcase, Calendar, Plus } from "lucide-react";
import { useState } from "react";

import AppButton from "@/components/common/AppButton";
import AppIcon from "@/components/common/AppIcon";
import AppLoader from "@/components/common/AppLoader";
import AppTable from "@/components/common/AppTable";
import CardGrid from "@/components/common/CardGrid";
import LinkCard from "@/components/common/LinkCard";
import PageFlexCol from "@/components/common/PageFlexCol";
import PageHeader from "@/components/common/PageHeader";
import SectionCard from "@/components/common/SectionCard";
import StatCard from "@/components/common/StatCard";
import { JOB_STAT_CARDS } from "@/constants/job";
import { JOB_COLUMNS, JOBS_PER_PAGE } from "@/constants/jobColumns";
import { CREATE_JOB_CARDS } from "@/constants/planner";
import { EMPTY_VALUE } from "@/constants/ui";
import { useGetJobs, useGetJobStats } from "@/hooks/useJobHook";
import type { Job } from "@/response-types/jobResponseType";
import type { JobsView } from "@/types/planner";
import type { AppTableColumn } from "@/types/ui";

import JobActionsMenu from "./JobActionsMenu";
import JobForm from "./JobForm";

// CMP
const JobsWaitingForGangTab = () => {
  // VARS
  const [view, setView] = useState<JobsView>("list");
  const [page, setPage] = useState(1);
  const {
    data: jobsResponse,
    isPending: isLoadingJobs,
    isPlaceholderData: isLoadingPage,
  } = useGetJobs({ page, limit: JOBS_PER_PAGE });
  const jobs = jobsResponse?.data.jobs ?? [];
  const pagination = jobsResponse?.data.pagination;
  // NOTE: deleting the last job of the last page would leave an empty page, so go back to the new last one
  const lastPage = Math.max(pagination?.totalPages ?? page, 1);
  if (!isLoadingPage && page > lastPage) setPage(lastPage);

  const stats = useGetJobStats().data?.data;

  // FUNCTIONS
  const columns: AppTableColumn<Job>[] = [
    ...JOB_COLUMNS,
    {
      key: "actions",
      label: "Actions",
      align: "right",
      // NOTE: the table keys its rows by position, so the key here stops one job's open dialog passing to another
      render: (job) => <JobActionsMenu key={job._id} job={job} />,
    },
  ];

  // JSX
  // NOTE: the key gives each source a fresh form
  if (view !== "list") {
    return <JobForm key={view} source={view} onBack={() => setView("list")} />;
  }

  return (
    <PageFlexCol>
      {/* DIVIDER Header ------------------------- */}
      <PageHeader
        pageHeading="Jobs waiting for a gang"
        pageDescription="Create jobs and see all of them."
        pageHeaderRightSection={
          <AppButton to="/planner/planning-board" variant="outline">
            <AppIcon icon={Calendar} inheritColor /> Planning board
          </AppButton>
        }
      />

      {/* DIVIDER Create a job ------------------------- */}
      <SectionCard title="Create a job" icon={Plus}>
        <CardGrid columns={2}>
          {CREATE_JOB_CARDS.map(({ view: targetView, ...item }) => (
            <LinkCard
              key={item.title}
              {...item}
              className="rounded-sm"
              onClick={() => setView(targetView)}
            />
          ))}
        </CardGrid>
        <p className="mt-4 text-muted-foreground">
          Add a new job here: from a Connect work order email, or for a private
          customer who rang the office.
        </p>
      </SectionCard>

      {/* DIVIDER Summary ------------------------- */}
      <CardGrid columns={5}>
        {JOB_STAT_CARDS.map(({ key, ...card }) => (
          <StatCard key={key} {...card} value={stats?.[key] ?? EMPTY_VALUE} />
        ))}
      </CardGrid>

      {/* DIVIDER Jobs ------------------------- */}
      <SectionCard title="Jobs" icon={Briefcase}>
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
      </SectionCard>
    </PageFlexCol>
  );
};

export default JobsWaitingForGangTab;

// IMPORTS
import { Briefcase, CalendarDays } from "lucide-react";
import { useState } from "react";
import { useSearchParams } from "react-router";

import CardGrid from "@/components/common/CardGrid";
import PageFlexCol from "@/components/common/PageFlexCol";
import PageHeader from "@/components/common/PageHeader";
import StatCard from "@/components/common/StatCard";
import { JOB_STAT_CARDS } from "@/constants/job";
import { JOBS_PER_PAGE } from "@/constants/jobColumns";
import { EMPTY_VALUE } from "@/constants/ui";
import { OPERATIVE_JOBS } from "@/dummy-data/operative/jobs";
import {
  useGetJobs,
  useGetJobStats,
  useGetTodayJobs,
} from "@/hooks/useJobHook";

import JobWorkspace from "./JobWorkspace";
import OperativeJobsSection from "./OperativeJobsSection";

// CMP
const Jobs = () => {
  // VARS
  const [searchParams] = useSearchParams();
  const openJob = OPERATIVE_JOBS.find(
    ({ ref }) => ref === searchParams.get("job"),
  );
  const [todayPage, setTodayPage] = useState(1);
  const [allPage, setAllPage] = useState(1);
  const today = useGetTodayJobs({ page: todayPage, limit: JOBS_PER_PAGE });
  const all = useGetJobs({ page: allPage, limit: JOBS_PER_PAGE });
  const stats = useGetJobStats().data?.data;

  // FUNCTIONS

  // JSX
  // A job in the address opens that job, otherwise the lists are shown
  if (openJob) return <JobWorkspace key={openJob.ref} job={openJob} />;

  return (
    <PageFlexCol>
      <PageHeader pageHeading="Jobs" pageDescription="Today's and all jobs" />

      <CardGrid columns={5}>
        {JOB_STAT_CARDS.map(({ key, ...card }) => (
          <StatCard key={key} {...card} value={stats?.[key] ?? EMPTY_VALUE} />
        ))}
      </CardGrid>

      <OperativeJobsSection
        title="Jobs for today"
        icon={CalendarDays}
        emptyText="Your gang has no visit today."
        variant="today"
        jobs={today.data?.data.jobs ?? []}
        page={today.data?.data.pagination.page ?? todayPage}
        pageCount={today.data?.data.pagination.totalPages ?? 1}
        onPageChange={setTodayPage}
        isLoading={today.isPending}
        isFetching={today.isFetching}
      />

      <OperativeJobsSection
        title="All jobs"
        icon={Briefcase}
        emptyText="There are no jobs."
        jobs={all.data?.data.jobs ?? []}
        page={all.data?.data.pagination.page ?? allPage}
        pageCount={all.data?.data.pagination.totalPages ?? 1}
        onPageChange={setAllPage}
        isLoading={all.isPending}
        isFetching={all.isFetching}
      />
    </PageFlexCol>
  );
};

export default Jobs;

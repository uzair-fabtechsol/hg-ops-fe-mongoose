// IMPORTS
import { Briefcase, CalendarDays } from "lucide-react";
import { useState } from "react";

import CardGrid from "@/components/common/CardGrid";
import PageFlexCol from "@/components/common/PageFlexCol";
import PageHeader from "@/components/common/PageHeader";
import StatCard from "@/components/common/StatCard";
import { JOB_STAT_CARDS } from "@/constants/job";
import { JOBS_PER_PAGE } from "@/constants/jobColumns";
import { EMPTY_VALUE } from "@/constants/ui";
import { useGetMe } from "@/hooks/useAuthHook";
import {
  useGetGangJobStats,
  useGetJobs,
  useGetTodayJobs,
} from "@/hooks/useJobHook";

import OperativeJobsSection from "./OperativeJobsSection";

// CMP
const Jobs = () => {
  // VARS
  const [todayPage, setTodayPage] = useState(1);
  const [allPage, setAllPage] = useState(1);
  const today = useGetTodayJobs({ page: todayPage, limit: JOBS_PER_PAGE });
  // NOTE: the operative sees only the jobs of the gang the session acts for, so wait for the gang before listing
  const gangId = useGetMe().data?.data.gang?._id;
  const all = useGetJobs(
    { gangId, page: allPage, limit: JOBS_PER_PAGE },
    { enabled: !!gangId },
  );
  const stats = useGetGangJobStats(gangId).data?.data;

  // FUNCTIONS

  // JSX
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

// IMPORTS
import {
  CalendarCheck,
  CalendarDays,
  Clock,
  CloudOff,
  Timer,
  Users,
} from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router";

import AppButton from "@/components/common/AppButton";
import AppDropDownMenu from "@/components/common/AppDropDownMenu";
import AppPageLoader from "@/components/common/AppPageLoader";
import AppTable from "@/components/common/AppTable";
import CardGrid from "@/components/common/CardGrid";
import EmptyState from "@/components/common/EmptyState";
import PageFlexCol from "@/components/common/PageFlexCol";
import PageHeader from "@/components/common/PageHeader";
import SectionCard from "@/components/common/SectionCard";
import StatCard from "@/components/common/StatCard";
import {
  JOB_VISITS_PER_PAGE,
  TIMESHEET_VISIT_COLUMNS,
} from "@/constants/jobVisit";
import { EMPTY_VALUE } from "@/constants/ui";
import {
  useGetJobVisits,
  useGetJobVisitsStatsOverview,
} from "@/hooks/useJobVisitHook";
import type { JobVisitResponseData } from "@/response-types/jobVisitResponseType";
import type { AppTableColumn } from "@/types/ui";
import { formatDuration } from "@/utils/date";

// Every job visit, newest visit date first, each with a way to its time sheets
// CMP
const TimesheetVisits = () => {
  // VARS
  const navigate = useNavigate();
  const [page, setPage] = useState(1);
  const { data, isPending, isPlaceholderData, refetch } = useGetJobVisits({
    page,
    limit: JOB_VISITS_PER_PAGE,
    sortBy: "visitDate",
    sortOrder: "desc",
  });
  const { data: statsResponse } = useGetJobVisitsStatsOverview();
  // A dash is shown until the numbers are in, and when they cannot be loaded
  const stats = statsResponse?.data;

  const columns: AppTableColumn<JobVisitResponseData>[] = [
    ...TIMESHEET_VISIT_COLUMNS,
    {
      key: "actions",
      label: "Actions",
      render: ({ _id }) => (
        <AppDropDownMenu
          items={[
            {
              label: "View time sheets",
              icon: Clock,
              onSelect: () => navigate(`/planner/timesheets/${_id}`),
            },
          ]}
        />
      ),
    },
  ];

  // FUNCTIONS

  // JSX
  if (isPending) return <AppPageLoader />;

  return (
    <PageFlexCol>
      <PageHeader
        pageHeading="Timesheets"
        pageDescription="The time worked on each job visit."
      />

      <CardGrid columns={4}>
        <StatCard
          label="Time worked"
          value={
            stats
              ? formatDuration(stats.totalMinutesWorked * 60_000)
              : EMPTY_VALUE
          }
          icon={Timer}
          description="all visits, without pauses"
        />
        <StatCard
          label="Operatives"
          value={stats?.operativesCount ?? EMPTY_VALUE}
          icon={Users}
          description="with a timer on any visit"
        />
        <StatCard
          label="Visits with time"
          value={stats?.visitsCount ?? EMPTY_VALUE}
          icon={CalendarCheck}
          description="at least one timer started"
        />
        <StatCard
          label="On the timer"
          value={stats?.runningTimersCount ?? EMPTY_VALUE}
          icon={Clock}
          description="running or paused, not in the total yet"
        />
      </CardGrid>

      {!data ? (
        <EmptyState
          icon={CloudOff}
          title="The job visits could not be loaded"
          description="Check your connection and try again."
          action={<AppButton onClick={() => refetch()}>Retry</AppButton>}
        />
      ) : (
        <SectionCard title="All job visits" icon={CalendarDays}>
          <AppTable
            columns={columns}
            data={data.data.jobVisits}
            serverPagination={{
              page,
              pageSize: JOB_VISITS_PER_PAGE,
              totalCount: data.data.pagination.totalDocuments,
              onPageChange: setPage,
              isLoading: isPlaceholderData,
            }}
          />
        </SectionCard>
      )}
    </PageFlexCol>
  );
};

export default TimesheetVisits;

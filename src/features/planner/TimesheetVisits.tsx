// IMPORTS
import { CloudOff, Clock } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router";

import AppButton from "@/components/common/AppButton";
import AppIcon from "@/components/common/AppIcon";
import AppPageLoader from "@/components/common/AppPageLoader";
import AppTable from "@/components/common/AppTable";
import EmptyState from "@/components/common/EmptyState";
import PageFlexCol from "@/components/common/PageFlexCol";
import PageHeader from "@/components/common/PageHeader";
import {
  JOB_VISITS_PER_PAGE,
  TIMESHEET_VISIT_COLUMNS,
} from "@/constants/jobVisit";
import { useGetJobVisits } from "@/hooks/useJobVisitHook";
import type { JobVisitResponseData } from "@/response-types/jobVisitResponseType";
import type { AppTableColumn } from "@/types/ui";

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

  const columns: AppTableColumn<JobVisitResponseData>[] = [
    ...TIMESHEET_VISIT_COLUMNS,
    {
      key: "actions",
      label: "Actions",
      render: ({ _id }) => (
        <AppButton
          size="sm"
          variant="outline"
          leftIcon={<AppIcon icon={Clock} inheritColor />}
          onClick={() => navigate(`/planner/timesheets/${_id}`)}
        >
          View time sheets
        </AppButton>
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

      {!data ? (
        <EmptyState
          icon={CloudOff}
          title="The job visits could not be loaded"
          description="Check your connection and try again."
          action={<AppButton onClick={() => refetch()}>Retry</AppButton>}
        />
      ) : (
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
      )}
    </PageFlexCol>
  );
};

export default TimesheetVisits;

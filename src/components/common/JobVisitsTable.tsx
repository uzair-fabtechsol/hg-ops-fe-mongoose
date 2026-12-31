// IMPORTS
import { CloudOff, Eye, Trash2 } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router";

import AppButton from "@/components/common/AppButton";
import AppDatePicker from "@/components/common/AppDatePicker";
import AppDropDownMenu from "@/components/common/AppDropDownMenu";
import AppFilter from "@/components/common/AppFilter";
import AppLoader from "@/components/common/AppLoader";
import AppSearchBar from "@/components/common/AppSearchBar";
import AppTable from "@/components/common/AppTable";
import ConfirmDialog from "@/components/common/ConfirmDialog";
import EmptyState from "@/components/common/EmptyState";
import {
  GANG_VISIT_COLUMNS,
  JOB_VISIT_BLOCK_FILTER_ITEMS,
  JOB_VISIT_COLUMNS,
  JOB_VISIT_FILTER_DEFAULT_VALUES,
  JOB_VISIT_OUTCOME_FILTER_ITEMS,
  JOB_VISIT_SCAFFOLDING_FILTER_ITEMS,
  JOB_VISIT_STATUS_FILTER_ITEMS,
  JOB_VISIT_TIME_SHEET_FILTER_ITEMS,
  JOB_VISITS_PER_PAGE,
} from "@/constants/jobVisit";
import { ALL_FILTER } from "@/constants/user";
import { useDeleteJobVisit, useGetJobVisits } from "@/hooks/useJobVisitHook";
import type {
  JobVisitResponseData,
  ListJobVisitsQuery,
} from "@/response-types/jobVisitResponseType";
import type { JobVisitFilters, JobVisitsTableProps } from "@/types/planner";
import type { AppTableColumn } from "@/types/ui";
import { toInputDate } from "@/utils/date";
import { formatUtcDate } from "@/utils/format";

// HELPER FUNCTIONS
// The filters as the API takes them: a filter left on "All" or empty is not sent
const toFilterQuery = ({
  search,
  status,
  scaffoldingRequired,
  plannerBlockStatus,
  outcomeType,
  timeSheetStatus,
  visitDateFrom,
  visitDateTo,
}: JobVisitFilters): ListJobVisitsQuery => ({
  search: search || undefined,
  status: status === ALL_FILTER ? undefined : status,
  scaffoldingRequired:
    scaffoldingRequired === ALL_FILTER
      ? undefined
      : scaffoldingRequired === "true",
  plannerBlockStatus:
    plannerBlockStatus === ALL_FILTER ? undefined : plannerBlockStatus,
  outcomeType: outcomeType === ALL_FILTER ? undefined : outcomeType,
  timeSheetStatus: timeSheetStatus === ALL_FILTER ? undefined : timeSheetStatus,
  visitDateFrom: visitDateFrom && toInputDate(visitDateFrom),
  visitDateTo: visitDateTo && toInputDate(visitDateTo),
});

// The visits of one job, or of one gang, newest visit date first, with filters
// CMP
const JobVisitsTable = ({ jobId, gangId }: JobVisitsTableProps) => {
  // VARS
  const navigate = useNavigate();
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState(JOB_VISIT_FILTER_DEFAULT_VALUES);
  const [visitToDelete, setVisitToDelete] =
    useState<JobVisitResponseData | null>(null);
  const filterQuery = toFilterQuery(filters);
  const isFiltered = Object.values(filterQuery).some(
    (value) => value !== undefined,
  );
  const { data, isPending, isError, isPlaceholderData, refetch } =
    useGetJobVisits({
      ...filterQuery,
      jobId,
      gangId,
      page,
      limit: JOB_VISITS_PER_PAGE,
      sortBy: "visitDate",
      sortOrder: "desc",
    });
  const { mutate: deleteVisit, isPending: isDeleting } = useDeleteJobVisit();

  // FUNCTIONS
  // A new filter starts again from the first page
  const handleFilterChange = <Key extends keyof JobVisitFilters>(
    key: Key,
    value: JobVisitFilters[Key],
  ) => {
    setFilters((current) => ({ ...current, [key]: value }));
    setPage(1);
  };

  // After a failure the dialog stays open, with the reason shown in a toast
  const handleDelete = () => {
    if (!visitToDelete) return;

    deleteVisit(visitToDelete._id, {
      onSuccess: () => {
        // NOTE: deleting the last visit of the last page would leave an empty page
        if (data?.data.jobVisits.length === 1 && page > 1) setPage(page - 1);
        setVisitToDelete(null);
      },
    });
  };

  const columns: AppTableColumn<JobVisitResponseData>[] = [
    ...(gangId ? GANG_VISIT_COLUMNS : JOB_VISIT_COLUMNS),
    {
      key: "actions",
      label: "Actions",
      render: (visit) => (
        <AppDropDownMenu
          label={`Actions for ${visit.title}`}
          items={[
            {
              label: "View",
              icon: Eye,
              onSelect: () =>
                navigate(
                  `/planner/jobs/${visit.jobDetails?._id ?? jobId}/visits/${visit._id}`,
                ),
            },
            // NOTE: the API deletes only a planned visit
            ...(visit.status === "planned"
              ? [
                  {
                    label: "Delete",
                    icon: Trash2,
                    variant: "destructive" as const,
                    onSelect: () => setVisitToDelete(visit),
                  },
                ]
              : []),
          ]}
        />
      ),
    },
  ];

  // The table, or what stands in its place
  const renderVisits = () => {
    if (isPending) return <AppLoader />;

    if (isError) {
      return (
        <EmptyState
          icon={CloudOff}
          title="The job visits could not be loaded"
          description="Check your connection and try again."
          action={<AppButton onClick={() => refetch()}>Retry</AppButton>}
        />
      );
    }

    if (data.data.pagination.totalDocuments === 0) {
      return (
        <p className="text-muted-foreground">
          {isFiltered
            ? "No visits match these filters"
            : "No visits have been planned"}
        </p>
      );
    }

    return (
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
    );
  };

  // JSX
  return (
    <div className="flex flex-col gap-4">
      {/* NOTE: the filters stay on screen whatever the list shows, so a choice can always be changed */}
      <div className="flex flex-wrap items-end gap-4">
        <AppSearchBar
          placeholder="Visit code or title"
          onChange={(search) => handleFilterChange("search", search)}
          className="min-w-56 flex-1"
        />
        <AppFilter
          label="Status"
          items={JOB_VISIT_STATUS_FILTER_ITEMS}
          value={filters.status}
          onChange={(status) => handleFilterChange("status", status)}
        />
        <AppFilter
          label="Outcome"
          items={JOB_VISIT_OUTCOME_FILTER_ITEMS}
          value={filters.outcomeType}
          onChange={(outcome) => handleFilterChange("outcomeType", outcome)}
        />
        <AppFilter
          label="Scaffolding request"
          items={JOB_VISIT_SCAFFOLDING_FILTER_ITEMS}
          value={filters.scaffoldingRequired}
          onChange={(request) =>
            handleFilterChange("scaffoldingRequired", request)
          }
        />
        <AppFilter
          label="Planner block"
          items={JOB_VISIT_BLOCK_FILTER_ITEMS}
          value={filters.plannerBlockStatus}
          onChange={(block) => handleFilterChange("plannerBlockStatus", block)}
        />
        <AppFilter
          label="Time sheets"
          items={JOB_VISIT_TIME_SHEET_FILTER_ITEMS}
          value={filters.timeSheetStatus}
          onChange={(approval) =>
            handleFilterChange("timeSheetStatus", approval)
          }
        />
        {/* NOTE: the API refuses a range that ends before it starts, so those days cannot be picked */}
        <AppDatePicker
          id="visit-date-from"
          label="Visit date from"
          value={filters.visitDateFrom}
          maxDate={filters.visitDateTo}
          onChange={(date) => handleFilterChange("visitDateFrom", date)}
        />
        <AppDatePicker
          id="visit-date-to"
          label="Visit date to"
          value={filters.visitDateTo}
          minDate={filters.visitDateFrom}
          onChange={(date) => handleFilterChange("visitDateTo", date)}
        />
      </div>

      {renderVisits()}

      {/* NOTE: it stays on screen while the request runs */}
      <ConfirmDialog
        open={visitToDelete !== null}
        onClose={() => setVisitToDelete(null)}
        variant="danger"
        icon={Trash2}
        title="Delete the visit?"
        description="This cannot be undone."
        message={
          visitToDelete
            ? `${visitToDelete.title} (${visitToDelete.code}) on ${formatUtcDate(visitToDelete.visitDate)} will be deleted. The gang's other visits keep their numbers.`
            : undefined
        }
        confirmLabel="Delete visit"
        onConfirm={handleDelete}
        isPending={isDeleting}
      />
    </div>
  );
};

export default JobVisitsTable;

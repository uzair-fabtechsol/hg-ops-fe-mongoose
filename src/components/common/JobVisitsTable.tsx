// IMPORTS
import { CloudOff, Eye, Trash2 } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router";

import AppButton from "@/components/common/AppButton";
import AppDropDownMenu from "@/components/common/AppDropDownMenu";
import AppLoader from "@/components/common/AppLoader";
import AppTable from "@/components/common/AppTable";
import ConfirmDialog from "@/components/common/ConfirmDialog";
import EmptyState from "@/components/common/EmptyState";
import {
  GANG_VISIT_COLUMNS,
  JOB_VISIT_COLUMNS,
  JOB_VISITS_PER_PAGE,
} from "@/constants/jobVisit";
import { useDeleteJobVisit, useGetJobVisits } from "@/hooks/useJobVisitHook";
import type { JobVisitResponseData } from "@/response-types/jobVisitResponseType";
import type { JobVisitsTableProps } from "@/types/planner";
import type { AppTableColumn } from "@/types/ui";
import { formatUtcDate } from "@/utils/format";

// The visits of one job, or of one gang, newest visit date first
// CMP
const JobVisitsTable = ({ jobId, gangId }: JobVisitsTableProps) => {
  // VARS
  const navigate = useNavigate();
  const [page, setPage] = useState(1);
  const [visitToDelete, setVisitToDelete] =
    useState<JobVisitResponseData | null>(null);
  const { data, isPending, isError, isPlaceholderData, refetch } =
    useGetJobVisits({
      jobId,
      gangId,
      page,
      limit: JOB_VISITS_PER_PAGE,
      sortBy: "visitDate",
      sortOrder: "desc",
    });
  const { mutate: deleteVisit, isPending: isDeleting } = useDeleteJobVisit();

  // FUNCTIONS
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
          label={`Actions for visit ${visit.visitNumber}`}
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

  // JSX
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
    return <p className="text-muted-foreground">No visits have been planned</p>;
  }

  return (
    <>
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
            ? `Visit #${visitToDelete.visitNumber} on ${formatUtcDate(visitToDelete.visitDate)} will be deleted. The gang's other visits keep their numbers.`
            : undefined
        }
        confirmLabel="Delete visit"
        onConfirm={handleDelete}
        isPending={isDeleting}
      />
    </>
  );
};

export default JobVisitsTable;

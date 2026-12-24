// IMPORTS
import { CloudOff, Tag } from "lucide-react";
import { useState } from "react";

import AppButton from "@/components/common/AppButton";
import AppDialog from "@/components/common/AppDialog";
import AppSearchBar from "@/components/common/AppSearchBar";
import AppTable from "@/components/common/AppTable";
import EmptyState from "@/components/common/EmptyState";
import { Checkbox } from "@/components/ui/checkbox";
import {
  JOB_SOR_LINES_MAX_ADD,
  JOB_SOR_LINES_PER_PAGE,
} from "@/constants/operativeJob";
import {
  useAddJobVisitSorLines,
  useGetJobVisitAvailableSorLines,
} from "@/hooks/useJobVisitHook";
import type { JobVisitAvailableSorLine } from "@/response-types/jobVisitResponseType";
import type { SorListDialogProps } from "@/types/operative";
import type { AppTableColumn } from "@/types/ui";
import { getSorUnitLabel } from "@/utils/sorLine";

// The company's SOR lines that are not on this visit. The leader selects some and submits them.
// NOTE: mount it only while it is open, so it always starts from the first page
// CMP
const SorListDialog = ({ visitId, canAdd, onClose }: SorListDialogProps) => {
  // VARS
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  // NOTE: ids, not rows, so the selection stays across pages and searches
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const { data, isPending, isError, isPlaceholderData, refetch } =
    useGetJobVisitAvailableSorLines(visitId, {
      page,
      limit: JOB_SOR_LINES_PER_PAGE,
      search: search || undefined,
    });

  const { mutate: addSorLines, isPending: isAdding } = useAddJobVisitSorLines();

  const columns: AppTableColumn<JobVisitAvailableSorLine>[] = [
    {
      key: "select",
      label: "Select",
      render: ({ _id, code }) => (
        <Checkbox
          aria-label={`Select ${code}`}
          checked={selectedIds.includes(_id)}
          disabled={
            isAdding ||
            (selectedIds.length >= JOB_SOR_LINES_MAX_ADD &&
              !selectedIds.includes(_id))
          }
          onCheckedChange={(checked) => handleSelect(_id, checked)}
        />
      ),
    },
    { key: "code", label: "Code" },
    { key: "description", label: "Description" },
    {
      key: "unit",
      label: "Unit",
      render: ({ unit }) => getSorUnitLabel(unit),
    },
  ];

  // FUNCTIONS
  // A new search starts again from the first page
  const handleSearchChange = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  const handleSelect = (id: string, isSelected: boolean) =>
    setSelectedIds((ids) =>
      isSelected ? [...ids, id] : ids.filter((selected) => selected !== id),
    );

  // After a failure the dialog stays open, with the selection kept
  const handleSubmit = () =>
    addSorLines(
      { jobVisitId: visitId, sorLineIds: selectedIds },
      { onSuccess: onClose },
    );

  // JSX
  return (
    <AppDialog
      open
      onClose={onClose}
      icon={Tag}
      size="lg"
      title="SOR list"
      description="SOR codes not on this visit."
      isLoading={isPending}
      // NOTE: Escape or a click outside must not hide a request in progress
      isLocked={isAdding}
      footer={
        <AppButton
          onClick={handleSubmit}
          loading={isAdding}
          disabled={!canAdd || selectedIds.length === 0}
        >
          Add selected ({selectedIds.length})
        </AppButton>
      }
    >
      {isError ? (
        <EmptyState
          icon={CloudOff}
          title="The SOR list could not be loaded"
          description="Check your connection and try again."
          action={<AppButton onClick={() => refetch()}>Retry</AppButton>}
        />
      ) : (
        <>
          {!canAdd && (
            <p className="text-muted-foreground">
              Start the timer to add SOR codes.
            </p>
          )}

          <AppSearchBar
            placeholder="Code or description"
            onChange={handleSearchChange}
          />

          <AppTable
            columns={columns}
            data={data?.data.sorLines ?? []}
            isRowSelected={({ _id }) => selectedIds.includes(_id)}
            serverPagination={{
              page,
              pageSize: JOB_SOR_LINES_PER_PAGE,
              totalCount: data?.data.pagination?.totalDocuments ?? 0,
              onPageChange: setPage,
              isLoading: isPlaceholderData,
            }}
          />
        </>
      )}
    </AppDialog>
  );
};

export default SorListDialog;

// IMPORTS
import { CloudOff, Tag } from "lucide-react";
import { useState } from "react";

import AppButton from "@/components/common/AppButton";
import AppDialog from "@/components/common/AppDialog";
import AppSearchBar from "@/components/common/AppSearchBar";
import AppTable from "@/components/common/AppTable";
import EmptyState from "@/components/common/EmptyState";
import { JOB_SOR_LINES_PER_PAGE } from "@/constants/operativeJob";
import { useGetJobVisitAvailableSorLines } from "@/hooks/useJobVisitHook";
import type { JobVisitAvailableSorLine } from "@/response-types/jobVisitResponseType";
import type { SorListDialogProps } from "@/types/operative";
import type { AppTableColumn } from "@/types/ui";
import { getSorUnitLabel } from "@/utils/sorLine";

// The company's SOR lines that are not on this visit. Read only, as no API adds one yet.
// NOTE: mount it only while it is open, so it always starts from the first page
// CMP
const SorListDialog = ({ visitId, onClose }: SorListDialogProps) => {
  // VARS
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const { data, isPending, isError, isPlaceholderData, refetch } =
    useGetJobVisitAvailableSorLines(visitId, {
      page,
      limit: JOB_SOR_LINES_PER_PAGE,
      search: search || undefined,
    });

  const columns: AppTableColumn<JobVisitAvailableSorLine>[] = [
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
          <AppSearchBar
            placeholder="Code or description"
            onChange={handleSearchChange}
          />

          <AppTable
            columns={columns}
            data={data?.data.sorLines ?? []}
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

// IMPORTS
import { useState } from "react";

import AppLoader from "@/components/common/AppLoader";
import AppSearchBar from "@/components/common/AppSearchBar";
import AppTable from "@/components/common/AppTable";
import { Badge } from "@/components/ui/badge";
import { JOB_SOR_LINES_PER_PAGE } from "@/constants/operativeJob";
import { useGetJobVisitSorLines } from "@/hooks/useJobVisitHook";
import type { JobVisitSorLine } from "@/response-types/jobVisitResponseType";
import type { VisitSorLinesProps } from "@/types/planner";
import type { AppTableColumn } from "@/types/ui";
import { formatExactMoney, penceToPounds } from "@/utils/format";
import { getSorUnitLabel } from "@/utils/sorLine";

// HELPER FUNCTIONS
const showPence = (pence: number | undefined) =>
  pence === undefined ? "—" : formatExactMoney(penceToPounds(pence));

// The SOR lines of the visit, with the quantity done and its value
// CMP
const VisitSorLines = ({ visitId, totalInPence }: VisitSorLinesProps) => {
  // VARS
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const { data, isPending, isError, isPlaceholderData } =
    useGetJobVisitSorLines(visitId, {
      page,
      limit: JOB_SOR_LINES_PER_PAGE,
      search: search || undefined,
    });
  const sorLines = data?.data.sorLines;
  const pagination = data?.data.pagination;

  const columns: AppTableColumn<JobVisitSorLine>[] = [
    { key: "code", label: "Code" },
    { key: "description", label: "Description" },
    {
      key: "unit",
      label: "Unit",
      render: ({ unit }) => getSorUnitLabel(unit),
    },
    {
      key: "isExtra",
      label: "Type",
      render: ({ isExtra }) => (
        <Badge variant={isExtra ? "default" : "secondary"}>
          {isExtra ? "Extra" : "Contract"}
        </Badge>
      ),
    },
    {
      key: "rateInPence",
      label: "Rate",
      render: ({ rateInPence }) => showPence(rateInPence),
    },
    { key: "quantity", label: "Quantity done" },
    {
      key: "value",
      label: "Value",
      render: ({ rateInPence, quantity }) =>
        showPence(
          rateInPence === undefined
            ? undefined
            : Math.round(rateInPence * quantity),
        ),
    },
  ];

  // FUNCTIONS
  // A new search starts again from the first page
  const handleSearchChange = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  // JSX
  if (isPending) return <AppLoader />;

  if (isError && !data) {
    return (
      <p className="text-muted-foreground">
        The SOR lines could not be loaded.
      </p>
    );
  }

  if (sorLines === null) {
    return (
      <p className="text-muted-foreground">
        SOR does not apply, as this job has no contract.
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <AppSearchBar
        placeholder="Code or description"
        onChange={handleSearchChange}
      />
      <AppTable
        columns={columns}
        data={sorLines ?? []}
        serverPagination={{
          page: pagination?.page ?? page,
          pageSize: JOB_SOR_LINES_PER_PAGE,
          totalCount: pagination?.totalDocuments ?? 0,
          onPageChange: setPage,
          isLoading: isPlaceholderData,
        }}
      />
      {/* NOTE: the server's total of every line, not only of the lines on this page */}
      <p className="text-right font-semibold">
        Total SOR value: {showPence(totalInPence)}
      </p>
    </div>
  );
};

export default VisitSorLines;

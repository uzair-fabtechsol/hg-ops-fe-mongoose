// IMPORTS
import { type ReactNode, useState } from "react";

import AppButton from "@/components/common/AppButton";
import {
  Table,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
} from "@/components/ui/table";
import {
  EMPTY_VALUE,
  TABLE_DEFAULT_PAGE_SIZE,
  TABLE_ALIGN_CLASSES,
} from "@/constants/ui";
import type { AppTableColumn, AppTableProps } from "@/types/ui";

// HELPER FUNCTIONS
const getCellContent = <Row,>(column: AppTableColumn<Row>, row: Row) => {
  if (column.render) return column.render(row);

  const value = row[column.key as keyof Row] as ReactNode;

  // 0 is a real value, so only missing or blank values become a dash
  return value === null || value === undefined || value === ""
    ? EMPTY_VALUE
    : value;
};

// Basic table: text headers, and cells that show text or any JSX through render
// CMP
const AppTable = <Row,>({
  columns,
  data,
  onRowClick,
  isRowSelected,
  hasPages = false,
  pageSize = TABLE_DEFAULT_PAGE_SIZE,
  serverPagination,
}: AppTableProps<Row>) => {
  // VARS
  const [page, setPage] = useState(0);

  const rowsPerPage = serverPagination?.pageSize ?? pageSize;
  const totalCount = serverPagination?.totalCount ?? data.length;
  const pageCount = Math.max(1, Math.ceil(totalCount / rowsPerPage));
  // Stays valid when the data shrinks, for example after a search
  const currentPage = serverPagination
    ? serverPagination.page - 1
    : Math.min(page, pageCount - 1);
  const firstRow = currentPage * rowsPerPage;
  // Server data is already one page, so only local pages are cut out here
  const visibleRows =
    hasPages && !serverPagination
      ? data.slice(firstRow, firstRow + rowsPerPage)
      : data;
  const showsPages =
    (hasPages || serverPagination !== undefined) && totalCount > 0;
  const isPageLoading = serverPagination?.isLoading ?? false;

  // FUNCTIONS
  // Takes a page index that starts at 0
  const goToPage = (index: number) => {
    if (serverPagination) {
      serverPagination.onPageChange(index + 1);
    } else {
      setPage(index);
    }
  };

  const handlePrevious = () => goToPage(currentPage - 1);
  const handleNext = () => goToPage(currentPage + 1);

  // JSX
  return (
    <>
      <Table>
        <TableHeader>
          <TableRow>
            {columns.map(({ key, label, align = "left" }) => (
              <TableHead key={key} className={TABLE_ALIGN_CLASSES[align]}>
                {label}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>

        <TableBody>
          {visibleRows.length === 0 ? (
            <TableRow>
              <TableCell colSpan={columns.length} className="text-center">
                {EMPTY_VALUE}
              </TableCell>
            </TableRow>
          ) : (
            visibleRows.map((row, rowIndex) => (
              <TableRow
                key={rowIndex}
                data-state={isRowSelected?.(row) ? "selected" : undefined}
                onClick={onRowClick && (() => onRowClick(row))}
                className={onRowClick && "cursor-pointer"}
              >
                {columns.map((column) => (
                  <TableCell
                    key={column.key}
                    className={TABLE_ALIGN_CLASSES[column.align ?? "left"]}
                  >
                    {getCellContent(column, row)}
                  </TableCell>
                ))}
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>

      {showsPages && (
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <span className="text-muted-foreground">
            Showing {firstRow + 1}–
            {Math.min(firstRow + rowsPerPage, totalCount)} of {totalCount}
          </span>

          <div className="ml-auto flex items-center gap-3">
            <AppButton
              variant="outline"
              size="sm"
              onClick={handlePrevious}
              disabled={currentPage === 0 || isPageLoading}
            >
              Previous
            </AppButton>
            <span className="text-muted-foreground">
              Page {currentPage + 1} of {pageCount}
            </span>
            <AppButton
              variant="outline"
              size="sm"
              onClick={handleNext}
              disabled={currentPage >= pageCount - 1 || isPageLoading}
            >
              Next
            </AppButton>
          </div>
        </div>
      )}
    </>
  );
};

export default AppTable;

// IMPORTS
import { ChevronLeft, ChevronRight } from "lucide-react";

import AppButton from "@/components/common/AppButton";
import AppIcon from "@/components/common/AppIcon";
import type { AppPaginationProps } from "@/types/ui";

// Buttons to move between the pages of a list of cards. A table has its own, in AppTable.
// CMP
const AppPagination = ({
  page,
  pageCount,
  onPageChange,
  isDisabled = false,
}: AppPaginationProps) => {
  // VARS
  // A list without results has no pages, but is still shown as page 1 of 1
  const totalPages = Math.max(pageCount, 1);

  // FUNCTIONS

  // JSX
  return (
    <div className="flex items-center justify-end gap-2">
      <AppButton
        type="button"
        variant="outline"
        size="icon-sm"
        aria-label="Previous page"
        disabled={isDisabled || page <= 1}
        onClick={() => onPageChange(page - 1)}
      >
        <AppIcon icon={ChevronLeft} inheritColor />
      </AppButton>
      <span className="text-xs text-muted-foreground">
        Page {page} of {totalPages}
      </span>
      <AppButton
        type="button"
        variant="outline"
        size="icon-sm"
        aria-label="Next page"
        disabled={isDisabled || page >= totalPages}
        onClick={() => onPageChange(page + 1)}
      >
        <AppIcon icon={ChevronRight} inheritColor />
      </AppButton>
    </div>
  );
};

export default AppPagination;

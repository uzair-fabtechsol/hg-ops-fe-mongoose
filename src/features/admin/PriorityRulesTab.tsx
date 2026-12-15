// IMPORTS
import { CloudOff, Flag, Plus } from "lucide-react";
import { useState } from "react";

import AppButton from "@/components/common/AppButton";
import AppIcon from "@/components/common/AppIcon";
import AppLoader from "@/components/common/AppLoader";
import AppNumberFilter from "@/components/common/AppNumberFilter";
import AppPagination from "@/components/common/AppPagination";
import AppSearchBar from "@/components/common/AppSearchBar";
import CardGrid from "@/components/common/CardGrid";
import EmptyState from "@/components/common/EmptyState";
import PageFlexCol from "@/components/common/PageFlexCol";
import PageHeader from "@/components/common/PageHeader";
import { PRIORITY_RULES_PER_PAGE } from "@/constants/priorityRule";
import { useGetPriorityRules } from "@/hooks/usePriorityRuleHook";
import { cn } from "@/lib/utils";

import PriorityRuleCard from "./PriorityRuleCard";
import PriorityRuleUpsertDialog from "./PriorityRuleUpsertDialog";

// The searchable and paged priority rules, as cards
// CMP
const PriorityRulesTab = () => {
  // VARS
  const [search, setSearch] = useState("");
  const [targetDays, setTargetDays] = useState<number>();
  const [page, setPage] = useState(1);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const {
    data: priorityRulesResponse,
    isPending,
    isError,
    isPlaceholderData,
    refetch,
  } = useGetPriorityRules({
    search: search || undefined,
    targetDays,
    page,
    limit: PRIORITY_RULES_PER_PAGE,
  });
  const priorityRules = priorityRulesResponse?.data.priorityRules ?? [];
  const pageCount = priorityRulesResponse?.data.pagination.totalPages ?? 1;

  // NOTE: deleting the last rule of the last page would leave an empty page, so go back to the new last one
  const lastPage = Math.max(priorityRulesResponse ? pageCount : page, 1);
  if (!isPlaceholderData && page > lastPage) setPage(lastPage);

  // FUNCTIONS
  // A new search starts again from the first page
  const handleSearchChange = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  const handleTargetDaysChange = (value: number | undefined) => {
    setTargetDays(value);
    setPage(1);
  };

  const handleOpenDialog = () => setIsDialogOpen(true);
  const handleCloseDialog = () => setIsDialogOpen(false);

  const handleRuleSaved = () => {
    // The newest rule is on the first page
    setPage(1);
    handleCloseDialog();
  };

  // JSX
  return (
    <PageFlexCol>
      <PageHeader
        pageHeading="Priority rules"
        pageDescription="Target completion windows for jobs. They set the overdue flags and the planning board."
        pageHeaderRightSection={
          <AppButton
            leftIcon={<AppIcon icon={Plus} inheritColor />}
            onClick={handleOpenDialog}
          >
            Add rule
          </AppButton>
        }
      />

      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap gap-3">
          <AppSearchBar
            placeholder="Title or description"
            onChange={handleSearchChange}
            className="min-w-56 flex-1"
          />
          <AppNumberFilter
            label="Target days"
            placeholder="Any, e.g. 7"
            onChange={handleTargetDaysChange}
          />
        </div>

        {isPending ? (
          <AppLoader />
        ) : isError ? (
          <EmptyState
            icon={CloudOff}
            title="The priority rules could not be loaded"
            description="Check your connection and try again."
            action={<AppButton onClick={() => refetch()}>Retry</AppButton>}
          />
        ) : priorityRules.length === 0 ? (
          <EmptyState
            icon={Flag}
            title="No priority rules found"
            description="Add a rule, or change the search or target days."
          />
        ) : (
          // Faded while the cards on screen still belong to the earlier request
          <div className={cn(isPlaceholderData && "opacity-60")}>
            <CardGrid columns={3}>
              {priorityRules.map((priorityRule) => (
                <PriorityRuleCard
                  key={priorityRule._id}
                  priorityRule={priorityRule}
                />
              ))}
            </CardGrid>
          </div>
        )}

        <AppPagination
          page={page}
          pageCount={pageCount}
          onPageChange={setPage}
          isDisabled={isPending || isError || isPlaceholderData}
        />
      </div>

      {/* NOTE: mounted only while open, so the form starts fresh each time */}
      {isDialogOpen && (
        <PriorityRuleUpsertDialog
          open={isDialogOpen}
          onClose={handleCloseDialog}
          onSaved={handleRuleSaved}
        />
      )}
    </PageFlexCol>
  );
};

export default PriorityRulesTab;

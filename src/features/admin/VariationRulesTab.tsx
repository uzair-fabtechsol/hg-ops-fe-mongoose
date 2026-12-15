// IMPORTS
import { CloudOff, Layers, Plus } from "lucide-react";
import { useState } from "react";

import AppButton from "@/components/common/AppButton";
import AppFilter from "@/components/common/AppFilter";
import AppIcon from "@/components/common/AppIcon";
import AppLoader from "@/components/common/AppLoader";
import AppPagination from "@/components/common/AppPagination";
import AppSearchBar from "@/components/common/AppSearchBar";
import CardGrid from "@/components/common/CardGrid";
import EmptyState from "@/components/common/EmptyState";
import PageFlexCol from "@/components/common/PageFlexCol";
import PageHeader from "@/components/common/PageHeader";
import { ALL_FILTER } from "@/constants/user";
import {
  VARIATION_RULE_STATUS_FILTER_ITEMS,
  VARIATION_RULES_PER_PAGE,
} from "@/constants/variationRule";
import { useGetVariationRules } from "@/hooks/useVariationRuleHook";
import { cn } from "@/lib/utils";
import type { VariationRule } from "@/response-types/variationRuleResponseType";
import type { VariationRuleStatusFilter } from "@/types/admin";

import VariationRuleCard from "./VariationRuleCard";
import VariationRuleUpsertDialog from "./VariationRuleUpsertDialog";

// The searchable, filtered and paged variation rules, as cards
// CMP
const VariationRulesTab = () => {
  // VARS
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<VariationRuleStatusFilter>(ALL_FILTER);
  const [page, setPage] = useState(1);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  // null while a new rule is being created
  const [selectedRule, setSelectedRule] = useState<VariationRule | null>(null);
  const {
    data: variationRulesResponse,
    isPending,
    isError,
    isPlaceholderData,
    refetch,
  } = useGetVariationRules({
    search: search || undefined,
    // Without a status the API returns every rule
    status: status === ALL_FILTER ? undefined : status,
    page,
    limit: VARIATION_RULES_PER_PAGE,
  });
  const variationRules = variationRulesResponse?.data.variationRules ?? [];
  const pageCount = variationRulesResponse?.data.pagination.totalPages ?? 1;

  // NOTE: deleting the last rule of the last page would leave an empty page, so go back to the new last one
  const lastPage = Math.max(variationRulesResponse ? pageCount : page, 1);
  if (!isPlaceholderData && page > lastPage) setPage(lastPage);

  // FUNCTIONS
  // A new search or filter starts again from the first page
  const handleSearchChange = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  const handleStatusChange = (value: VariationRuleStatusFilter) => {
    setStatus(value);
    setPage(1);
  };

  const handleOpenCreateDialog = () => {
    setSelectedRule(null);
    setIsDialogOpen(true);
  };

  const handleOpenUpdateDialog = (variationRule: VariationRule) => {
    setSelectedRule(variationRule);
    setIsDialogOpen(true);
  };

  const handleCloseDialog = () => setIsDialogOpen(false);

  // Under a status filter the card leaves the list, which can leave its page empty
  const handleStatusChanged = () => {
    if (status !== ALL_FILTER && variationRules.length === 1) setPage(1);
  };

  const handleRuleSaved = () => {
    // The newest rule is on the first page. An update can also take the only card off its page.
    if (!selectedRule || variationRules.length === 1) setPage(1);
    handleCloseDialog();
  };

  // JSX
  return (
    <PageFlexCol>
      <PageHeader
        pageHeading="Variation rules"
        pageDescription="Rules to follow when a variation is added to a job."
        pageHeaderRightSection={
          <AppButton
            leftIcon={<AppIcon icon={Plus} inheritColor />}
            onClick={handleOpenCreateDialog}
          >
            Add rule
          </AppButton>
        }
      />

      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-end gap-4">
          <AppSearchBar
            placeholder="Title or description"
            onChange={handleSearchChange}
            className="min-w-56 flex-1"
          />
          <AppFilter
            label="Status"
            items={VARIATION_RULE_STATUS_FILTER_ITEMS}
            value={status}
            onChange={handleStatusChange}
          />
        </div>

        {isPending ? (
          <AppLoader />
        ) : isError ? (
          <EmptyState
            icon={CloudOff}
            title="The variation rules could not be loaded"
            description="Check your connection and try again."
            action={<AppButton onClick={() => refetch()}>Retry</AppButton>}
          />
        ) : variationRules.length === 0 ? (
          <EmptyState
            icon={Layers}
            title="No variation rules found"
            description="Add a rule, or change the search or status filter."
          />
        ) : (
          // Faded while the cards on screen still belong to the earlier request
          <div className={cn(isPlaceholderData && "opacity-60")}>
            <CardGrid columns={3}>
              {variationRules.map((variationRule) => (
                <VariationRuleCard
                  key={variationRule._id}
                  variationRule={variationRule}
                  onUpdate={handleOpenUpdateDialog}
                  onStatusChanged={handleStatusChanged}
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
        <VariationRuleUpsertDialog
          open={isDialogOpen}
          variationRule={selectedRule}
          onClose={handleCloseDialog}
          onSaved={handleRuleSaved}
        />
      )}
    </PageFlexCol>
  );
};

export default VariationRulesTab;

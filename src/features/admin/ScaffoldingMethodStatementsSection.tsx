// IMPORTS
import { CloudOff, ListOrdered, Plus } from "lucide-react";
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
import {
  SCAFFOLDING_METHOD_STATEMENT_ACTIVITY_FILTER_ITEMS,
  SCAFFOLDING_METHOD_STATEMENT_STATUS_FILTER_ITEMS,
  SCAFFOLDING_METHOD_STATEMENTS_PER_PAGE,
} from "@/constants/scaffoldingMethodStatement";
import { ALL_FILTER } from "@/constants/user";
import { useGetScaffoldingMethodStatements } from "@/hooks/useScaffoldingMethodStatementHook";
import { cn } from "@/lib/utils";
import type { ScaffoldingMethodStatement } from "@/response-types/scaffoldingMethodStatementResponseType";
import type {
  ScaffoldingMethodStatementActivityFilter,
  ScaffoldingMethodStatementStatusFilter,
} from "@/types/admin";

import ScaffoldingMethodStatementCard from "./ScaffoldingMethodStatementCard";
import ScaffoldingMethodStatementUpsertDialog from "./ScaffoldingMethodStatementUpsertDialog";

// The searchable, filtered and paged scaffolding method statement steps, as cards
// CMP
const ScaffoldingMethodStatementsSection = () => {
  // VARS
  const [search, setSearch] = useState("");
  const [status, setStatus] =
    useState<ScaffoldingMethodStatementStatusFilter>(ALL_FILTER);
  const [activityType, setActivityType] =
    useState<ScaffoldingMethodStatementActivityFilter>(ALL_FILTER);
  const [page, setPage] = useState(1);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  // null while a new step is being created
  const [selected, setSelected] = useState<ScaffoldingMethodStatement | null>(
    null,
  );
  const {
    data: response,
    isPending,
    isError,
    isPlaceholderData,
    refetch,
  } = useGetScaffoldingMethodStatements({
    search: search || undefined,
    // Without an activity the API returns the steps of every activity
    activityType: activityType === ALL_FILTER ? undefined : activityType,
    // Without a status the API returns every step
    status: status === ALL_FILTER ? undefined : status,
    page,
    limit: SCAFFOLDING_METHOD_STATEMENTS_PER_PAGE,
  });
  const scaffoldingMethodStatements =
    response?.data.scaffoldingMethodStatements ?? [];
  const pageCount = response?.data.pagination.totalPages ?? 1;

  // FUNCTIONS
  // A new search or filter starts again from the first page
  const handleSearchChange = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  const handleStatusChange = (
    value: ScaffoldingMethodStatementStatusFilter,
  ) => {
    setStatus(value);
    setPage(1);
  };

  const handleActivityChange = (
    value: ScaffoldingMethodStatementActivityFilter,
  ) => {
    setActivityType(value);
    setPage(1);
  };

  const handleOpenCreateDialog = () => {
    setSelected(null);
    setIsDialogOpen(true);
  };

  const handleOpenUpdateDialog = (
    scaffoldingMethodStatement: ScaffoldingMethodStatement,
  ) => {
    setSelected(scaffoldingMethodStatement);
    setIsDialogOpen(true);
  };

  const handleCloseDialog = () => setIsDialogOpen(false);

  // NOTE: a delete, or a status change under a status filter, can take the only card off its page
  const handleListChanged = () => {
    if (scaffoldingMethodStatements.length === 1) setPage(1);
  };

  const handleSaved = () => {
    // An update can take the only card off its page, for example when its activity or step number changes the list. A new step can land on any page, so the first one is shown.
    if (!selected || scaffoldingMethodStatements.length === 1) setPage(1);
    handleCloseDialog();
  };

  // JSX
  return (
    <PageFlexCol>
      <div className="flex flex-wrap items-end gap-4">
        <AppSearchBar
          placeholder="Title or description"
          onChange={handleSearchChange}
          className="min-w-56 flex-1"
        />
        <AppFilter
          label="Activity"
          items={SCAFFOLDING_METHOD_STATEMENT_ACTIVITY_FILTER_ITEMS}
          value={activityType}
          onChange={handleActivityChange}
        />
        <AppFilter
          label="Status"
          items={SCAFFOLDING_METHOD_STATEMENT_STATUS_FILTER_ITEMS}
          value={status}
          onChange={handleStatusChange}
        />
        <AppButton
          leftIcon={<AppIcon icon={Plus} inheritColor />}
          onClick={handleOpenCreateDialog}
        >
          Add step
        </AppButton>
      </div>

      {isPending ? (
        <AppLoader />
      ) : isError ? (
        <EmptyState
          icon={CloudOff}
          title="The steps could not be loaded"
          description="Check your connection and try again."
          action={<AppButton onClick={() => refetch()}>Retry</AppButton>}
        />
      ) : scaffoldingMethodStatements.length === 0 ? (
        <EmptyState
          icon={ListOrdered}
          title="No steps found"
          description="Add a step, or change the search or filters."
        />
      ) : (
        // Faded while the cards on screen still belong to the earlier request
        <div className={cn(isPlaceholderData && "opacity-60")}>
          <CardGrid columns={3}>
            {scaffoldingMethodStatements.map((scaffoldingMethodStatement) => (
              <ScaffoldingMethodStatementCard
                key={scaffoldingMethodStatement._id}
                scaffoldingMethodStatement={scaffoldingMethodStatement}
                onUpdate={handleOpenUpdateDialog}
                onListChanged={handleListChanged}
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

      {/* NOTE: mounted only while open, so the form starts fresh each time */}
      {isDialogOpen && (
        <ScaffoldingMethodStatementUpsertDialog
          open={isDialogOpen}
          scaffoldingMethodStatement={selected}
          onClose={handleCloseDialog}
          onSaved={handleSaved}
        />
      )}
    </PageFlexCol>
  );
};

export default ScaffoldingMethodStatementsSection;

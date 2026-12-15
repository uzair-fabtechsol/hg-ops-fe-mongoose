// IMPORTS
import { CloudOff, HardHat, Plus } from "lucide-react";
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
  SCAFFOLDING_RISK_ASSESSMENT_ACTIVITY_FILTER_ITEMS,
  SCAFFOLDING_RISK_ASSESSMENT_STATUS_FILTER_ITEMS,
  SCAFFOLDING_RISK_ASSESSMENTS_PER_PAGE,
} from "@/constants/scaffoldingRiskAssessment";
import { ALL_FILTER } from "@/constants/user";
import { useGetScaffoldingRiskAssessments } from "@/hooks/useScaffoldingRiskAssessmentHook";
import { cn } from "@/lib/utils";
import type { ScaffoldingRiskAssessment } from "@/response-types/scaffoldingRiskAssessmentResponseType";
import type {
  ScaffoldingRiskAssessmentActivityFilter,
  ScaffoldingRiskAssessmentStatusFilter,
} from "@/types/admin";

import ScaffoldingRiskAssessmentCard from "./ScaffoldingRiskAssessmentCard";
import ScaffoldingRiskAssessmentUpsertDialog from "./ScaffoldingRiskAssessmentUpsertDialog";

// The searchable, filtered and paged scaffolding risk assessments, as cards
// CMP
const ScaffoldingRiskAssessmentsSection = () => {
  // VARS
  const [search, setSearch] = useState("");
  const [status, setStatus] =
    useState<ScaffoldingRiskAssessmentStatusFilter>(ALL_FILTER);
  const [activityType, setActivityType] =
    useState<ScaffoldingRiskAssessmentActivityFilter>(ALL_FILTER);
  const [page, setPage] = useState(1);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  // null while a new risk assessment is being created
  const [selected, setSelected] = useState<ScaffoldingRiskAssessment | null>(
    null,
  );
  const {
    data: response,
    isPending,
    isError,
    isPlaceholderData,
    refetch,
  } = useGetScaffoldingRiskAssessments({
    search: search || undefined,
    // Without an activity the API returns the checks of every activity
    activityType: activityType === ALL_FILTER ? undefined : activityType,
    // Without a status the API returns every risk assessment
    status: status === ALL_FILTER ? undefined : status,
    page,
    limit: SCAFFOLDING_RISK_ASSESSMENTS_PER_PAGE,
  });
  const scaffoldingRiskAssessments =
    response?.data.scaffoldingRiskAssessments ?? [];
  const pageCount = response?.data.pagination.totalPages ?? 1;

  // FUNCTIONS
  // A new search or filter starts again from the first page
  const handleSearchChange = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  const handleStatusChange = (value: ScaffoldingRiskAssessmentStatusFilter) => {
    setStatus(value);
    setPage(1);
  };

  const handleActivityChange = (
    value: ScaffoldingRiskAssessmentActivityFilter,
  ) => {
    setActivityType(value);
    setPage(1);
  };

  const handleOpenCreateDialog = () => {
    setSelected(null);
    setIsDialogOpen(true);
  };

  const handleOpenUpdateDialog = (
    scaffoldingRiskAssessment: ScaffoldingRiskAssessment,
  ) => {
    setSelected(scaffoldingRiskAssessment);
    setIsDialogOpen(true);
  };

  const handleCloseDialog = () => setIsDialogOpen(false);

  // NOTE: a delete, or a status change under a status filter, can take the only card off its page
  const handleListChanged = () => {
    if (scaffoldingRiskAssessments.length === 1) setPage(1);
  };

  const handleSaved = () => {
    // The newest one is on the first page. An update can also take the only card off its page.
    if (!selected || scaffoldingRiskAssessments.length === 1) setPage(1);
    handleCloseDialog();
  };

  // JSX
  return (
    <PageFlexCol>
      <div className="flex flex-wrap items-end gap-4">
        <AppSearchBar
          placeholder="Hazard, question or help text"
          onChange={handleSearchChange}
          className="min-w-56 flex-1"
        />
        <AppFilter
          label="Activity"
          items={SCAFFOLDING_RISK_ASSESSMENT_ACTIVITY_FILTER_ITEMS}
          value={activityType}
          onChange={handleActivityChange}
        />
        <AppFilter
          label="Status"
          items={SCAFFOLDING_RISK_ASSESSMENT_STATUS_FILTER_ITEMS}
          value={status}
          onChange={handleStatusChange}
        />
        <AppButton
          leftIcon={<AppIcon icon={Plus} inheritColor />}
          onClick={handleOpenCreateDialog}
        >
          Add risk assessment
        </AppButton>
      </div>

      {isPending ? (
        <AppLoader />
      ) : isError ? (
        <EmptyState
          icon={CloudOff}
          title="The risk assessments could not be loaded"
          description="Check your connection and try again."
          action={<AppButton onClick={() => refetch()}>Retry</AppButton>}
        />
      ) : scaffoldingRiskAssessments.length === 0 ? (
        <EmptyState
          icon={HardHat}
          title="No risk assessments found"
          description="Add a risk assessment, or change the search or status filter."
        />
      ) : (
        // Faded while the cards on screen still belong to the earlier request
        <div className={cn(isPlaceholderData && "opacity-60")}>
          <CardGrid columns={3}>
            {scaffoldingRiskAssessments.map((scaffoldingRiskAssessment) => (
              <ScaffoldingRiskAssessmentCard
                key={scaffoldingRiskAssessment._id}
                scaffoldingRiskAssessment={scaffoldingRiskAssessment}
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
        <ScaffoldingRiskAssessmentUpsertDialog
          open={isDialogOpen}
          scaffoldingRiskAssessment={selected}
          onClose={handleCloseDialog}
          onSaved={handleSaved}
        />
      )}
    </PageFlexCol>
  );
};

export default ScaffoldingRiskAssessmentsSection;

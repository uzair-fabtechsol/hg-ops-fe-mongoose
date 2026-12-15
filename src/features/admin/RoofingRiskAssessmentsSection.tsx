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
  ROOFING_RISK_ASSESSMENT_STATUS_FILTER_ITEMS,
  ROOFING_RISK_ASSESSMENTS_PER_PAGE,
} from "@/constants/roofingRiskAssessment";
import { ALL_FILTER } from "@/constants/user";
import { useGetRoofingRiskAssessments } from "@/hooks/useRoofingRiskAssessmentHook";
import { cn } from "@/lib/utils";
import type { RoofingRiskAssessment } from "@/response-types/roofingRiskAssessmentResponseType";
import type { RoofingRiskAssessmentStatusFilter } from "@/types/admin";

import RoofingRiskAssessmentCard from "./RoofingRiskAssessmentCard";
import RoofingRiskAssessmentUpsertDialog from "./RoofingRiskAssessmentUpsertDialog";

// The searchable, filtered and paged roofing risk assessments, as cards
// CMP
const RoofingRiskAssessmentsSection = () => {
  // VARS
  const [search, setSearch] = useState("");
  const [status, setStatus] =
    useState<RoofingRiskAssessmentStatusFilter>(ALL_FILTER);
  const [page, setPage] = useState(1);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  // null while a new risk assessment is being created
  const [selected, setSelected] = useState<RoofingRiskAssessment | null>(null);
  const {
    data: response,
    isPending,
    isError,
    isPlaceholderData,
    refetch,
  } = useGetRoofingRiskAssessments({
    search: search || undefined,
    // Without a status the API returns every risk assessment
    status: status === ALL_FILTER ? undefined : status,
    page,
    limit: ROOFING_RISK_ASSESSMENTS_PER_PAGE,
  });
  const roofingRiskAssessments = response?.data.roofingRiskAssessments ?? [];
  const pageCount = response?.data.pagination.totalPages ?? 1;

  // FUNCTIONS
  // A new search or filter starts again from the first page
  const handleSearchChange = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  const handleStatusChange = (value: RoofingRiskAssessmentStatusFilter) => {
    setStatus(value);
    setPage(1);
  };

  const handleOpenCreateDialog = () => {
    setSelected(null);
    setIsDialogOpen(true);
  };

  const handleOpenUpdateDialog = (
    roofingRiskAssessment: RoofingRiskAssessment,
  ) => {
    setSelected(roofingRiskAssessment);
    setIsDialogOpen(true);
  };

  const handleCloseDialog = () => setIsDialogOpen(false);

  // NOTE: a delete, or a status change under a status filter, can take the only card off its page
  const handleListChanged = () => {
    if (roofingRiskAssessments.length === 1) setPage(1);
  };

  const handleSaved = () => {
    // The newest one is on the first page. An update can also take the only card off its page.
    if (!selected || roofingRiskAssessments.length === 1) setPage(1);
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
          label="Status"
          items={ROOFING_RISK_ASSESSMENT_STATUS_FILTER_ITEMS}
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
      ) : roofingRiskAssessments.length === 0 ? (
        <EmptyState
          icon={HardHat}
          title="No risk assessments found"
          description="Add a risk assessment, or change the search or status filter."
        />
      ) : (
        // Faded while the cards on screen still belong to the earlier request
        <div className={cn(isPlaceholderData && "opacity-60")}>
          <CardGrid columns={3}>
            {roofingRiskAssessments.map((roofingRiskAssessment) => (
              <RoofingRiskAssessmentCard
                key={roofingRiskAssessment._id}
                roofingRiskAssessment={roofingRiskAssessment}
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
        <RoofingRiskAssessmentUpsertDialog
          open={isDialogOpen}
          roofingRiskAssessment={selected}
          onClose={handleCloseDialog}
          onSaved={handleSaved}
        />
      )}
    </PageFlexCol>
  );
};

export default RoofingRiskAssessmentsSection;

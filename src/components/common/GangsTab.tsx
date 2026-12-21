// IMPORTS
import { Plus } from "lucide-react";
import { useState } from "react";

import AppButton from "@/components/common/AppButton";
import AppFilter from "@/components/common/AppFilter";
import AppIcon from "@/components/common/AppIcon";
import AppLoader from "@/components/common/AppLoader";
import AppPagination from "@/components/common/AppPagination";
import AppSearchBar from "@/components/common/AppSearchBar";
import AppSearchFilter from "@/components/common/AppSearchFilter";
import CardGrid from "@/components/common/CardGrid";
import GangCard from "@/components/common/GangCard";
import GangCreationDialog from "@/components/common/GangCreationDialog";
import PageFlexCol from "@/components/common/PageFlexCol";
import PageHeader from "@/components/common/PageHeader";
import SegmentedToggle from "@/components/common/SegmentedToggle";
import {
  GANG_STATUS_FILTER_ITEMS,
  GANG_TYPE_OPTIONS,
  GANGS_PER_PAGE,
} from "@/constants/gang";
import {
  ALL_COMPANIES_ITEM,
  ALL_FILTER,
  COMPANIES_PER_PAGE,
} from "@/constants/user";
import { useGetGangs } from "@/hooks/gangHooks";
import { useGetCompanies } from "@/hooks/useCompanyHook";
import { cn } from "@/lib/utils";
import type { GangType } from "@/response-types/gangResponseType";
import type { GangStatusFilter, GangsTabProps } from "@/types/gang";

// The searchable, filtered and paged gangs of one type
// NOTE: shared by the administrator and the roofing planner, each with their own gang details page
// CMP
const GangsTab = ({
  gangDetailsBasePath,
  typeOptions = GANG_TYPE_OPTIONS,
}: GangsTabProps) => {
  // VARS
  const [gangType, setGangType] = useState<GangType>(typeOptions[0].value);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<GangStatusFilter>(ALL_FILTER);
  const [companyId, setCompanyId] = useState<string>(ALL_FILTER);
  const [page, setPage] = useState(1);
  const [companySearch, setCompanySearch] = useState("");
  const [companyPage, setCompanyPage] = useState(1);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const {
    data: gangsResponse,
    isPending: isLoadingGangs,
    isPlaceholderData: isLoadingPage,
    isError: hasGangsFailed,
  } = useGetGangs({
    type: gangType,
    search: search || undefined,
    status: status === ALL_FILTER ? undefined : status,
    companyId: companyId === ALL_FILTER ? undefined : companyId,
    page,
    limit: GANGS_PER_PAGE,
  });
  const gangs = gangsResponse?.data.gangs ?? [];
  const pageCount = gangsResponse?.data.pagination.totalPages ?? 1;

  const companies = useGetCompanies({
    page: companyPage,
    limit: COMPANIES_PER_PAGE,
    search: companySearch || undefined,
  });
  const companyItems = (companies.data?.data.companies ?? []).map(
    ({ _id: id, registeredBusinessName }) => ({
      itemLabel: registeredBusinessName,
      itemValue: id,
    }),
  );

  // NOTE: deleting the last gang of the last page would leave an empty page, so go back to the new last one
  const lastPage = Math.max(gangsResponse ? pageCount : page, 1);
  if (!isLoadingPage && page > lastPage) setPage(lastPage);

  // FUNCTIONS
  // A new type, search or filter starts again from the first page
  const handleTypeChange = (value: GangType) => {
    setGangType(value);
    setPage(1);
  };

  const handleSearchChange = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  const handleStatusChange = (value: GangStatusFilter) => {
    setStatus(value);
    setPage(1);
  };

  const handleCompanyChange = (value: string) => {
    setCompanyId(value);
    setPage(1);
  };

  const handleCompanySearch = (value: string) => {
    setCompanySearch(value);
    setCompanyPage(1);
  };

  const handleOpenDialog = () => setIsDialogOpen(true);
  const handleCloseDialog = () => setIsDialogOpen(false);

  // JSX
  return (
    <PageFlexCol>
      <PageHeader
        pageHeading="Gangs & pairings"
        pageDescription="Add a new gang without code. Daily pairing changes are made by the planner on the planning board."
        pageHeaderRightSection={
          <AppButton
            leftIcon={<AppIcon icon={Plus} inheritColor />}
            onClick={handleOpenDialog}
          >
            Add gang
          </AppButton>
        }
      />

      <div className="flex flex-col gap-4">
        {typeOptions.length > 1 && (
          <SegmentedToggle
            options={typeOptions}
            value={gangType}
            onChange={handleTypeChange}
            ariaLabel="Gang type"
          />
        )}

        <div className="flex flex-wrap items-end gap-4">
          <AppSearchBar
            placeholder="Gang code"
            onChange={handleSearchChange}
            className="min-w-56 flex-1"
          />
          <AppFilter
            label="Status"
            items={GANG_STATUS_FILTER_ITEMS}
            value={status}
            onChange={handleStatusChange}
          />
          <AppSearchFilter
            label="Company"
            searchPlaceholder="Search companies"
            items={companyItems}
            pinnedItem={ALL_COMPANIES_ITEM}
            value={companyId}
            onChange={handleCompanyChange}
            onSearchChange={handleCompanySearch}
            page={companyPage}
            pageCount={companies.data?.data.pagination.totalPages ?? 1}
            totalCount={companies.data?.data.pagination.totalDocuments ?? 0}
            onPageChange={setCompanyPage}
            isLoading={companies.isFetching}
            emptyText={
              companies.isError
                ? "The companies could not be loaded"
                : "No companies found"
            }
          />
        </div>

        {isLoadingGangs ? (
          <AppLoader />
        ) : gangs.length === 0 ? (
          <p className="text-muted-foreground">
            {hasGangsFailed
              ? "The gangs could not be loaded"
              : "No gangs found"}
          </p>
        ) : (
          // Faded while the cards on screen still belong to the earlier request
          <div className={cn(isLoadingPage && "opacity-60")}>
            <CardGrid columns={3}>
              {gangs.map((gang) => (
                <GangCard
                  key={gang._id}
                  gang={gang}
                  gangDetailsBasePath={gangDetailsBasePath}
                />
              ))}
            </CardGrid>
          </div>
        )}

        <AppPagination
          page={page}
          pageCount={pageCount}
          onPageChange={setPage}
          isDisabled={isLoadingPage}
        />
      </div>

      <GangCreationDialog
        open={isDialogOpen}
        onClose={handleCloseDialog}
        typeOptions={typeOptions}
      />
    </PageFlexCol>
  );
};

export default GangsTab;

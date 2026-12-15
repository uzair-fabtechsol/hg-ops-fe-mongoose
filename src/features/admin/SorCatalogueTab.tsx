// IMPORTS
import { List, Plus } from "lucide-react";
import { useState } from "react";

import AppButton from "@/components/common/AppButton";
import AppFilter from "@/components/common/AppFilter";
import AppIcon from "@/components/common/AppIcon";
import AppLoader from "@/components/common/AppLoader";
import AppSearchBar from "@/components/common/AppSearchBar";
import AppSearchFilter from "@/components/common/AppSearchFilter";
import AppTable from "@/components/common/AppTable";
import PageFlexCol from "@/components/common/PageFlexCol";
import PageHeader from "@/components/common/PageHeader";
import SectionCard from "@/components/common/SectionCard";
import StatusBadge from "@/components/common/StatusBadge";
import { Badge } from "@/components/ui/badge";
import {
  SOR_LINE_STATUS_FILTER_ITEMS,
  SOR_LINE_UNIT_FILTER_ITEMS,
  SOR_LINE_UNIT_OPTIONS,
  SOR_LINES_PER_PAGE,
} from "@/constants/sorLine";
import {
  ALL_COMPANIES_ITEM,
  ALL_FILTER,
  COMPANIES_PER_PAGE,
} from "@/constants/user";
import SorLineActionsMenu from "@/features/admin/SorLineActionsMenu";
import SorLineDialog from "@/features/admin/SorLineDialog";
import { useGetCompanies } from "@/hooks/useCompanyHook";
import { useGetSorLines } from "@/hooks/useSorLineHook";
import type {
  SorLineUnit,
  SorLineWithCompany,
} from "@/response-types/sorLineResponseType";
import type { SorLineStatusFilter, SorLineUnitFilter } from "@/types/admin";
import type { AppTableColumn } from "@/types/ui";
import { formatExactMoney, penceToPounds } from "@/utils/format";

// HELPER FUNCTIONS
const getUnitLabel = (unit: SorLineUnit) =>
  SOR_LINE_UNIT_OPTIONS.find(({ value }) => value === unit)?.label ?? unit;

// CMP
const SorCatalogueTab = () => {
  // VARS
  const [unit, setUnit] = useState<SorLineUnitFilter>(ALL_FILTER);
  const [status, setStatus] = useState<SorLineStatusFilter>(ALL_FILTER);
  const [companyId, setCompanyId] = useState<string>(ALL_FILTER);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [isAddOpen, setIsAddOpen] = useState(false);

  const [companySearch, setCompanySearch] = useState("");
  const [companyPage, setCompanyPage] = useState(1);
  const companies = useGetCompanies({
    page: companyPage,
    limit: COMPANIES_PER_PAGE,
    search: companySearch || undefined,
  });
  const companyItems = (companies.data?.data.companies ?? []).map(
    ({ id, registeredBusinessName }) => ({
      itemLabel: registeredBusinessName,
      itemValue: id,
    }),
  );

  const {
    data: sorLinesResponse,
    isPending: isLoadingSorLines,
    isPlaceholderData: isLoadingPage,
  } = useGetSorLines({
    page,
    limit: SOR_LINES_PER_PAGE,
    search: search || undefined,
    unit: unit === ALL_FILTER ? undefined : unit,
    status: status === ALL_FILTER ? undefined : status,
    companyId: companyId === ALL_FILTER ? undefined : companyId,
  });
  const sorLines = sorLinesResponse?.data.sorLines ?? [];
  const pagination = sorLinesResponse?.data.pagination;
  // NOTE: deleting or filtering out the last line of the last page would leave an empty page, so go back to the new last one
  const lastPage = Math.max(pagination?.totalPages ?? page, 1);
  if (!isLoadingPage && page > lastPage) setPage(lastPage);

  // FUNCTIONS
  // A new search or filter starts again from the first page
  const handleSearchChange = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  const handleUnitChange = (value: SorLineUnitFilter) => {
    setUnit(value);
    setPage(1);
  };

  const handleStatusChange = (value: SorLineStatusFilter) => {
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

  const columns: AppTableColumn<SorLineWithCompany>[] = [
    { key: "code", label: "Code" },
    { key: "description", label: "Description" },
    {
      key: "unit",
      label: "Unit",
      render: ({ unit }) => (
        <Badge variant="secondary">{getUnitLabel(unit)}</Badge>
      ),
    },
    {
      key: "rateInPence",
      label: "Rate",
      render: ({ rateInPence }) => formatExactMoney(penceToPounds(rateInPence)),
    },
    {
      key: "companyDetails",
      label: "Company",
      render: ({ companyDetails }) => companyDetails?.registeredBusinessName,
    },
    {
      key: "status",
      label: "Status",
      render: ({ status }) => (
        <StatusBadge
          label={status === "active" ? "Active" : "Inactive"}
          tone={status === "active" ? "success" : "neutral"}
        />
      ),
    },
    {
      key: "actions",
      label: "Actions",
      align: "right",
      // NOTE: rows are keyed by position, so the menu is keyed by SOR line to keep an open dialog with its own SOR line
      render: (sorLine) => (
        <SorLineActionsMenu key={sorLine.id} sorLine={sorLine} />
      ),
    },
  ];

  // JSX
  return (
    <PageFlexCol>
      <PageHeader
        pageHeading="SOR lines"
        pageDescription="Add and manage the lines of the Schedule of Rates. Every change is audited."
        pageHeaderRightSection={
          <AppButton
            leftIcon={<AppIcon icon={Plus} inheritColor />}
            onClick={() => setIsAddOpen(true)}
          >
            Add SOR line
          </AppButton>
        }
      />

      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-end gap-4">
          <AppSearchBar
            placeholder="Code or description"
            onChange={handleSearchChange}
            className="min-w-56 flex-1"
          />
          <AppFilter
            label="Unit"
            items={SOR_LINE_UNIT_FILTER_ITEMS}
            value={unit}
            onChange={handleUnitChange}
          />
          <AppFilter
            label="Status"
            items={SOR_LINE_STATUS_FILTER_ITEMS}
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

        <SectionCard title="All SOR lines" icon={List}>
          {isLoadingSorLines ? (
            <AppLoader />
          ) : (
            <AppTable
              columns={columns}
              data={sorLines}
              serverPagination={{
                page: pagination?.page ?? page,
                pageSize: SOR_LINES_PER_PAGE,
                totalCount: pagination?.totalDocuments ?? 0,
                onPageChange: setPage,
                isLoading: isLoadingPage,
              }}
            />
          )}
        </SectionCard>
      </div>

      {isAddOpen && <SorLineDialog open onClose={() => setIsAddOpen(false)} />}
    </PageFlexCol>
  );
};

export default SorCatalogueTab;

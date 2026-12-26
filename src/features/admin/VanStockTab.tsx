// IMPORTS
import { Boxes, ClipboardCheck, PackagePlus } from "lucide-react";
import { useState } from "react";

import AppButton from "@/components/common/AppButton";
import AppIcon from "@/components/common/AppIcon";
import AppLoader from "@/components/common/AppLoader";
import AppSearchBar from "@/components/common/AppSearchBar";
import AppTable from "@/components/common/AppTable";
import PageFlexCol from "@/components/common/PageFlexCol";
import PageHeader from "@/components/common/PageHeader";
import SectionCard from "@/components/common/SectionCard";
import { Badge } from "@/components/ui/badge";
import { VAN_STOCKS_PER_PAGE } from "@/constants/stock";
import { ALL_FILTER } from "@/constants/user";
import { useGetVanStocks } from "@/hooks/useVanStockHook";
import type { VanStock } from "@/response-types/vanStockResponseType";
import type { VanStockMode } from "@/types/admin";
import type { AppTableColumn } from "@/types/ui";
import { formatDate, formatQuantity } from "@/utils/format";
import { getUnitLabel } from "@/utils/material";

import VanFilter from "./VanFilter";
import VanStockActionsMenu from "./VanStockActionsMenu";
import VanStockDialog from "./VanStockDialog";

// CMP
const VanStockTab = () => {
  // VARS
  const [vanId, setVanId] = useState<string>(ALL_FILTER);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [mode, setMode] = useState<VanStockMode | null>(null);

  const {
    data: response,
    isPending: isLoadingStocks,
    isPlaceholderData: isLoadingPage,
  } = useGetVanStocks({
    page,
    limit: VAN_STOCKS_PER_PAGE,
    search: search || undefined,
    vanId: vanId === ALL_FILTER ? undefined : vanId,
    sortBy: "updatedAt",
  });
  const vanStocks = response?.data.vanStocks ?? [];
  const pagination = response?.data.pagination;
  // NOTE: filtering out the last row of the last page would leave an empty page, so go back to the new last one
  const lastPage = Math.max(pagination?.totalPages ?? page, 1);
  if (!isLoadingPage && page > lastPage) setPage(lastPage);

  const columns: AppTableColumn<VanStock>[] = [
    {
      key: "materialDetails",
      label: "Material",
      render: ({ materialDetails }) => materialDetails?.title ?? "—",
    },
    {
      key: "vanDetails",
      label: "Van",
      render: ({ vanDetails }) =>
        vanDetails
          ? `${vanDetails.name} (${vanDetails.registrationNumber})`
          : "—",
    },
    {
      key: "quantity",
      label: "Quantity",
      // The count can be below zero, which needs attention
      render: ({ quantity }) => (
        <span className={quantity < 0 ? "text-destructive" : undefined}>
          {formatQuantity(quantity)}
        </span>
      ),
    },
    {
      key: "unit",
      label: "Unit",
      render: ({ materialDetails }) =>
        materialDetails ? (
          <Badge variant="secondary">
            {getUnitLabel(materialDetails.unit)}
          </Badge>
        ) : (
          "—"
        ),
    },
    {
      key: "updatedAt",
      label: "Last changed",
      render: ({ updatedAt }) => formatDate(updatedAt),
    },
    {
      key: "actions",
      label: "Actions",
      align: "right",
      // NOTE: rows are keyed by position, so the menu is keyed by record to keep an open dialog with its own row
      render: (vanStock) => (
        <VanStockActionsMenu key={vanStock._id} vanStock={vanStock} />
      ),
    },
  ];

  // FUNCTIONS
  // A new search or filter starts again from the first page
  const handleSearchChange = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  const handleVanChange = (value: string) => {
    setVanId(value);
    setPage(1);
  };

  // JSX
  return (
    <PageFlexCol>
      <PageHeader
        pageHeading="Van stock"
        pageDescription="How much of each material every van holds. Every change is audited."
        pageHeaderRightSection={
          <div className="flex flex-wrap gap-2">
            <AppButton
              variant="outline"
              leftIcon={<AppIcon icon={ClipboardCheck} inheritColor />}
              onClick={() => setMode("correct")}
            >
              Correct count
            </AppButton>
            <AppButton
              leftIcon={<AppIcon icon={PackagePlus} inheritColor />}
              onClick={() => setMode("restock")}
            >
              Restock van
            </AppButton>
          </div>
        }
      />

      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-end gap-4">
          <AppSearchBar
            placeholder="Material title"
            onChange={handleSearchChange}
            className="min-w-56 flex-1"
          />
          <VanFilter value={vanId} onChange={handleVanChange} />
        </div>

        <SectionCard title="Stock in vans" icon={Boxes}>
          {isLoadingStocks ? (
            <AppLoader />
          ) : (
            <AppTable
              columns={columns}
              data={vanStocks}
              serverPagination={{
                page: pagination?.page ?? page,
                pageSize: VAN_STOCKS_PER_PAGE,
                totalCount: pagination?.totalDocuments ?? 0,
                onPageChange: setPage,
                isLoading: isLoadingPage,
              }}
            />
          )}
        </SectionCard>
      </div>

      {mode && <VanStockDialog mode={mode} onClose={() => setMode(null)} />}
    </PageFlexCol>
  );
};

export default VanStockTab;

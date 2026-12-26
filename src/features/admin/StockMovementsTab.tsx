// IMPORTS
import { ArrowLeftRight } from "lucide-react";
import { useState } from "react";

import AppFilter from "@/components/common/AppFilter";
import AppLoader from "@/components/common/AppLoader";
import AppTable from "@/components/common/AppTable";
import PageFlexCol from "@/components/common/PageFlexCol";
import PageHeader from "@/components/common/PageHeader";
import SectionCard from "@/components/common/SectionCard";
import StatusBadge from "@/components/common/StatusBadge";
import {
  STOCK_MOVEMENT_TYPE_FILTER_ITEMS,
  STOCK_MOVEMENT_TYPE_LABELS,
  STOCK_MOVEMENTS_PER_PAGE,
} from "@/constants/stock";
import { ALL_FILTER } from "@/constants/user";
import { useGetStockMovements } from "@/hooks/useStockMovementHook";
import type { StockMovement } from "@/response-types/stockMovementResponseType";
import type { StockMovementTypeFilter } from "@/types/admin";
import type { AppTableColumn } from "@/types/ui";
import { formatDateTime, formatQuantity } from "@/utils/format";
import { getUnitLabel } from "@/utils/material";

import MaterialFilter from "./MaterialFilter";
import VanFilter from "./VanFilter";

// CMP
const StockMovementsTab = () => {
  // VARS
  const [vanId, setVanId] = useState<string>(ALL_FILTER);
  const [materialId, setMaterialId] = useState<string>(ALL_FILTER);
  const [type, setType] = useState<StockMovementTypeFilter>(ALL_FILTER);
  const [page, setPage] = useState(1);

  const {
    data: response,
    isPending: isLoadingMovements,
    isPlaceholderData: isLoadingPage,
  } = useGetStockMovements({
    page,
    limit: STOCK_MOVEMENTS_PER_PAGE,
    vanId: vanId === ALL_FILTER ? undefined : vanId,
    materialId: materialId === ALL_FILTER ? undefined : materialId,
    type: type === ALL_FILTER ? undefined : type,
  });
  const movements = response?.data.stockMovements ?? [];
  const pagination = response?.data.pagination;

  const columns: AppTableColumn<StockMovement>[] = [
    {
      key: "createdAt",
      label: "When",
      render: ({ createdAt }) => formatDateTime(createdAt),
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
      key: "materialDetails",
      label: "Material",
      render: ({ materialDetails }) => materialDetails?.title ?? "—",
    },
    {
      key: "type",
      label: "Type",
      render: ({ type, jobDetails, jobVisitDetails }) => (
        <div className="flex items-center gap-2">
          <StatusBadge
            label={STOCK_MOVEMENT_TYPE_LABELS[type]}
            tone={type === "restock" ? "success" : "neutral"}
          />
          {[jobDetails?.code, jobVisitDetails?.code]
            .filter(Boolean)
            .join(" · ")}
        </div>
      ),
    },
    {
      key: "quantity",
      label: "Change",
      render: ({ quantity, materialDetails }) =>
        `${quantity > 0 ? "+" : ""}${formatQuantity(quantity)} ${materialDetails ? getUnitLabel(materialDetails.unit) : ""}`,
    },
    {
      key: "quantityAfter",
      label: "Count after",
      render: ({ quantityAfter }) => formatQuantity(quantityAfter),
    },
    { key: "note", label: "Note" },
    {
      key: "createdByDetails",
      label: "By",
      render: ({ createdByDetails }) => createdByDetails?.fullName ?? "—",
    },
  ];

  // FUNCTIONS
  // A new filter starts again from the first page
  const handleVanChange = (value: string) => {
    setVanId(value);
    setPage(1);
  };

  const handleMaterialChange = (value: string) => {
    setMaterialId(value);
    setPage(1);
  };

  const handleTypeChange = (value: StockMovementTypeFilter) => {
    setType(value);
    setPage(1);
  };

  // JSX
  return (
    <PageFlexCol>
      <PageHeader
        pageHeading="Stock movements"
        pageDescription="The history of every change to van stock."
      />

      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-end gap-4">
          <VanFilter value={vanId} onChange={handleVanChange} />
          <MaterialFilter value={materialId} onChange={handleMaterialChange} />
          <AppFilter
            label="Type"
            items={STOCK_MOVEMENT_TYPE_FILTER_ITEMS}
            value={type}
            onChange={handleTypeChange}
          />
        </div>

        <SectionCard title="All movements" icon={ArrowLeftRight}>
          {isLoadingMovements ? (
            <AppLoader />
          ) : (
            <AppTable
              columns={columns}
              data={movements}
              serverPagination={{
                page: pagination?.page ?? page,
                pageSize: STOCK_MOVEMENTS_PER_PAGE,
                totalCount: pagination?.totalDocuments ?? 0,
                onPageChange: setPage,
                isLoading: isLoadingPage,
              }}
            />
          )}
        </SectionCard>
      </div>
    </PageFlexCol>
  );
};

export default StockMovementsTab;

// IMPORTS
import { isAxiosError } from "axios";
import { Truck } from "lucide-react";
import { useState } from "react";

import AppAlert from "@/components/common/AppAlert";
import AppLoader from "@/components/common/AppLoader";
import AppSearchBar from "@/components/common/AppSearchBar";
import AppTable from "@/components/common/AppTable";
import PageFlexCol from "@/components/common/PageFlexCol";
import PageHeader from "@/components/common/PageHeader";
import SectionCard from "@/components/common/SectionCard";
import { VAN_STOCKS_PER_PAGE } from "@/constants/stock";
import { useGetVanStocks } from "@/hooks/useVanStockHook";
import type { VanStock as VanStockRecord } from "@/response-types/vanStockResponseType";
import type { AppTableColumn } from "@/types/ui";
import { formatDate, formatQuantity } from "@/utils/format";
import { getUnitLabel } from "@/utils/material";

// HELPER FUNCTIONS
// The server says why, for example that only the leader of a gang can view its van stock
const getErrorMessage = (error: unknown) =>
  isAxiosError<{ message?: string }>(error)
    ? error.response?.data?.message
    : undefined;

// The stock of the van of the gang the operative leads. It is read only.
// CMP
const VanStock = () => {
  // VARS
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  // NOTE: without a van ID the server returns the leader's own van
  const {
    data: response,
    error,
    isPending: isLoadingStocks,
    isPlaceholderData: isLoadingPage,
  } = useGetVanStocks({
    page,
    limit: VAN_STOCKS_PER_PAGE,
    search: search || undefined,
    sortBy: "updatedAt",
  });
  const vanStocks = response?.data.vanStocks ?? [];
  const pagination = response?.data.pagination;
  // NOTE: a count corrected or removed elsewhere can leave the last page empty, so go back to the new last one
  const lastPage = Math.max(pagination?.totalPages ?? page, 1);
  if (!isLoadingPage && page > lastPage) setPage(lastPage);
  // The van is known only from its stock rows
  const van = vanStocks[0]?.vanDetails;

  const columns: AppTableColumn<VanStockRecord>[] = [
    {
      key: "materialDetails",
      label: "Item",
      render: ({ materialDetails }) => materialDetails?.title ?? "—",
    },
    {
      key: "quantity",
      label: "In van",
      align: "right",
      // The count can be below zero, which needs attention
      render: ({ quantity, materialDetails }) => (
        <b className={quantity < 0 ? "text-destructive" : undefined}>
          {formatQuantity(quantity)}{" "}
          {materialDetails && getUnitLabel(materialDetails.unit)}
        </b>
      ),
    },
    {
      key: "updatedAt",
      label: "Last changed",
      render: ({ updatedAt }) => formatDate(updatedAt),
    },
  ];

  // FUNCTIONS
  // A new search starts again from the first page
  const handleSearchChange = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  // JSX
  return (
    <PageFlexCol>
      <PageHeader
        pageHeading="Van stock"
        pageDescription={
          van
            ? `${van.name} (${van.registrationNumber})`
            : "The material in your gang's van."
        }
      />

      {error && !response ? (
        <AppAlert
          variant="warning"
          title={getErrorMessage(error) ?? "The van stock could not be loaded"}
        />
      ) : (
        <div className="flex flex-col gap-4">
          <AppSearchBar
            placeholder="Search items"
            onChange={handleSearchChange}
          />

          <SectionCard title="Stock in your van" icon={Truck}>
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

          <p className="text-muted-foreground">
            Quantities only, no stock values.
          </p>
        </div>
      )}
    </PageFlexCol>
  );
};

export default VanStock;

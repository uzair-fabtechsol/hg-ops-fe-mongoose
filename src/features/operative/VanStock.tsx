// IMPORTS
import { isAxiosError } from "axios";
import { useState } from "react";

import AppAlert from "@/components/common/AppAlert";
import AppPagination from "@/components/common/AppPagination";
import AppSearchBar from "@/components/common/AppSearchBar";
import PageFlexCol from "@/components/common/PageFlexCol";
import PageHeader from "@/components/common/PageHeader";
import { VAN_CRATES_PER_PAGE } from "@/constants/stock";
import { useGetVanStocks } from "@/hooks/useVanStockHook";

import VanTopView from "./VanTopView";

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
    limit: VAN_CRATES_PER_PAGE,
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

          <VanTopView
            vanStocks={vanStocks}
            registrationNumber={van?.registrationNumber}
            emptyText={
              search ? "No items match your search" : "No stock to show"
            }
            isLoading={isLoadingStocks}
            isLoadingPage={isLoadingPage}
          />

          <AppPagination
            page={pagination?.page ?? page}
            pageCount={pagination?.totalPages ?? 1}
            onPageChange={setPage}
            isDisabled={isLoadingPage}
          />

          <p className="text-muted-foreground">
            Quantities only, no stock values.
          </p>
        </div>
      )}
    </PageFlexCol>
  );
};

export default VanStock;

// IMPORTS
import { Package } from "lucide-react";
import { useState } from "react";

import AppAlert from "@/components/common/AppAlert";
import AppLoader from "@/components/common/AppLoader";
import AppPagination from "@/components/common/AppPagination";
import AppSearchBar from "@/components/common/AppSearchBar";
import CardGrid from "@/components/common/CardGrid";
import PageFlexCol from "@/components/common/PageFlexCol";
import StatCard from "@/components/common/StatCard";
import { JOB_VAN_STOCKS_PER_PAGE } from "@/constants/stock";
import { useGetVanStocks } from "@/hooks/useVanStockHook";
import type { StatusBadgeItem } from "@/types/ui";
import { getApiErrorMessage } from "@/utils/apiError";
import { formatDate, formatQuantity } from "@/utils/format";
import { getUnitLabel } from "@/utils/material";

// HELPER FUNCTIONS
// Only a count that needs attention has a badge
const getStockBadges = (quantity: number): StatusBadgeItem[] | undefined => {
  if (quantity < 0) return [{ label: "Below zero", tone: "danger" }];
  if (quantity === 0) return [{ label: "None left", tone: "warning" }];
};

// The material in the van of the gang the leader leads, one card for each. It is read only.
// CMP
const JobMaterialsTab = () => {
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
    limit: JOB_VAN_STOCKS_PER_PAGE,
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
  if (error && !response) {
    return (
      <AppAlert
        variant="warning"
        title={getApiErrorMessage(error) ?? "The van stock could not be loaded"}
      />
    );
  }

  return (
    <PageFlexCol>
      <div className="flex flex-col gap-4">
        {van && (
          <p className="text-muted-foreground">
            In {van.name} ({van.registrationNumber})
          </p>
        )}

        <AppSearchBar
          placeholder="Search materials"
          onChange={handleSearchChange}
        />

        {isLoadingStocks ? (
          <AppLoader />
        ) : (
          <>
            {vanStocks.length === 0 && (
              <p className="text-muted-foreground">
                {search ? "No materials match your search" : "No stock to show"}
              </p>
            )}

            <CardGrid columns={3} className={isLoadingPage ? "opacity-50" : ""}>
              {vanStocks.map(
                ({ _id, materialDetails, quantity, updatedAt }) => (
                  <StatCard
                    key={_id}
                    label={materialDetails?.title ?? "—"}
                    value={formatQuantity(quantity)}
                    icon={Package}
                    description={
                      materialDetails
                        ? `Unit: ${getUnitLabel(materialDetails.unit)}`
                        : ""
                    }
                    badges={getStockBadges(quantity)}
                    details={[
                      { label: "Last changed", value: formatDate(updatedAt) },
                    ]}
                  />
                ),
              )}
            </CardGrid>

            <AppPagination
              page={pagination?.page ?? page}
              pageCount={pagination?.totalPages ?? 1}
              onPageChange={setPage}
              isDisabled={isLoadingPage}
            />
          </>
        )}
      </div>
    </PageFlexCol>
  );
};

export default JobMaterialsTab;

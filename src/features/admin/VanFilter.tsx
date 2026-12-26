// IMPORTS
import { useState } from "react";

import AppSearchFilter from "@/components/common/AppSearchFilter";
import { ALL_VANS_ITEM, STOCK_OPTIONS_PER_PAGE } from "@/constants/stock";
import { useGetVans } from "@/hooks/useVanHook";
import type { StockFilterProps } from "@/types/admin";

// Filter by van, searched and paged by the server
// CMP
const VanFilter = ({ value, onChange }: StockFilterProps) => {
  // VARS
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const vans = useGetVans({
    page,
    limit: STOCK_OPTIONS_PER_PAGE,
    search: search || undefined,
    sortBy: "name",
    sortOrder: "asc",
  });
  const items = (vans.data?.data.vans ?? []).map(
    ({ _id, name, registrationNumber }) => ({
      itemLabel: `${name} (${registrationNumber})`,
      itemValue: _id,
    }),
  );

  // FUNCTIONS
  // A new search starts again from the first page
  const handleSearch = (nextSearch: string) => {
    setSearch(nextSearch);
    setPage(1);
  };

  // JSX
  return (
    <AppSearchFilter
      label="Van"
      searchPlaceholder="Name or registration"
      items={items}
      pinnedItem={ALL_VANS_ITEM}
      value={value}
      onChange={onChange}
      onSearchChange={handleSearch}
      page={page}
      pageCount={vans.data?.data.pagination.totalPages ?? 1}
      totalCount={vans.data?.data.pagination.totalDocuments ?? 0}
      onPageChange={setPage}
      isLoading={vans.isFetching}
      emptyText={
        vans.isError ? "The vans could not be loaded" : "No vans found"
      }
    />
  );
};

export default VanFilter;

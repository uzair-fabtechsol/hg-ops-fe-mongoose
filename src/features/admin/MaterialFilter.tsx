// IMPORTS
import { useState } from "react";

import AppSearchFilter from "@/components/common/AppSearchFilter";
import { ALL_MATERIALS_ITEM, STOCK_OPTIONS_PER_PAGE } from "@/constants/stock";
import { useGetMaterials } from "@/hooks/useMaterialHook";
import type { StockFilterProps } from "@/types/admin";

// Filter by material, searched and paged by the server
// CMP
const MaterialFilter = ({ value, onChange }: StockFilterProps) => {
  // VARS
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const materials = useGetMaterials({
    page,
    limit: STOCK_OPTIONS_PER_PAGE,
    search: search || undefined,
    sortBy: "title",
    sortOrder: "asc",
  });
  const items = (materials.data?.data.materials ?? []).map(
    ({ _id, title }) => ({ itemLabel: title, itemValue: _id }),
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
      label="Material"
      searchPlaceholder="Search materials"
      items={items}
      pinnedItem={ALL_MATERIALS_ITEM}
      value={value}
      onChange={onChange}
      onSearchChange={handleSearch}
      page={page}
      pageCount={materials.data?.data.pagination.totalPages ?? 1}
      totalCount={materials.data?.data.pagination.totalDocuments ?? 0}
      onPageChange={setPage}
      isLoading={materials.isFetching}
      emptyText={
        materials.isError
          ? "The materials could not be loaded"
          : "No materials found"
      }
    />
  );
};

export default MaterialFilter;

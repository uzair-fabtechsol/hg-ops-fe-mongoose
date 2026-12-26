// IMPORTS
import { Package, Plus } from "lucide-react";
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
  ALL_CATEGORIES_ITEM,
  MATERIAL_CATEGORY_OPTIONS_PER_PAGE,
} from "@/constants/materialCategory";
import {
  MATERIAL_STATUS_FILTER_ITEMS,
  MATERIAL_UNIT_FILTER_ITEMS,
  MATERIALS_PER_PAGE,
} from "@/constants/materials";
import { ALL_FILTER } from "@/constants/user";
import { useGetMaterialCategories } from "@/hooks/useMaterialCategoryHook";
import { useGetMaterials } from "@/hooks/useMaterialHook";
import type { Material } from "@/response-types/materialResponseType";
import type { MaterialStatusFilter, MaterialUnitFilter } from "@/types/admin";
import type { AppTableColumn } from "@/types/ui";
import { formatExactMoney, penceToPounds } from "@/utils/format";
import { getUnitLabel } from "@/utils/material";

import MaterialActionsMenu from "./MaterialActionsMenu";
import MaterialDialog from "./MaterialDialog";

// CMP
const MaterialsTab = () => {
  // VARS
  const [unit, setUnit] = useState<MaterialUnitFilter>(ALL_FILTER);
  const [status, setStatus] = useState<MaterialStatusFilter>(ALL_FILTER);
  const [categoryId, setCategoryId] = useState<string>(ALL_FILTER);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [isAddOpen, setIsAddOpen] = useState(false);

  const [categorySearch, setCategorySearch] = useState("");
  const [categoryPage, setCategoryPage] = useState(1);
  const categories = useGetMaterialCategories({
    page: categoryPage,
    limit: MATERIAL_CATEGORY_OPTIONS_PER_PAGE,
    search: categorySearch || undefined,
    sortBy: "title",
    sortOrder: "asc",
  });
  const categoryItems = (categories.data?.data.materialCategories ?? []).map(
    ({ _id, title }) => ({ itemLabel: title, itemValue: _id }),
  );

  const {
    data: response,
    isPending: isLoadingMaterials,
    isPlaceholderData: isLoadingPage,
  } = useGetMaterials({
    page,
    limit: MATERIALS_PER_PAGE,
    search: search || undefined,
    unit: unit === ALL_FILTER ? undefined : unit,
    status: status === ALL_FILTER ? undefined : status,
    categoryId: categoryId === ALL_FILTER ? undefined : categoryId,
  });
  const materials = response?.data.materials ?? [];
  const pagination = response?.data.pagination;
  // NOTE: deleting or filtering out the last row of the last page would leave an empty page, so go back to the new last one
  const lastPage = Math.max(pagination?.totalPages ?? page, 1);
  if (!isLoadingPage && page > lastPage) setPage(lastPage);

  const columns: AppTableColumn<Material>[] = [
    { key: "title", label: "Title" },
    {
      key: "categoryDetails",
      label: "Category",
      render: ({ categoryDetails }) => categoryDetails.title,
    },
    {
      key: "unit",
      label: "Unit",
      render: ({ unit }) => (
        <Badge variant="secondary">{getUnitLabel(unit)}</Badge>
      ),
    },
    {
      key: "priceInPence",
      label: "Price per unit",
      render: ({ priceInPence }) =>
        priceInPence === null
          ? "—"
          : formatExactMoney(penceToPounds(priceInPence)),
    },
    { key: "description", label: "Description" },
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
      // NOTE: rows are keyed by position, so the menu is keyed by material to keep an open dialog with its own material
      render: (material) => (
        <MaterialActionsMenu key={material._id} material={material} />
      ),
    },
  ];

  // FUNCTIONS
  // A new search or filter starts again from the first page
  const handleSearchChange = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  const handleUnitChange = (value: MaterialUnitFilter) => {
    setUnit(value);
    setPage(1);
  };

  const handleStatusChange = (value: MaterialStatusFilter) => {
    setStatus(value);
    setPage(1);
  };

  const handleCategoryChange = (value: string) => {
    setCategoryId(value);
    setPage(1);
  };

  const handleCategorySearch = (value: string) => {
    setCategorySearch(value);
    setCategoryPage(1);
  };

  // JSX
  return (
    <PageFlexCol>
      <PageHeader
        pageHeading="Materials"
        pageDescription="The items used on jobs. Every change is audited."
        pageHeaderRightSection={
          <AppButton
            leftIcon={<AppIcon icon={Plus} inheritColor />}
            onClick={() => setIsAddOpen(true)}
          >
            Add material
          </AppButton>
        }
      />

      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-end gap-4">
          <AppSearchBar
            placeholder="Title or description"
            onChange={handleSearchChange}
            className="min-w-56 flex-1"
          />
          <AppSearchFilter
            label="Category"
            searchPlaceholder="Search categories"
            items={categoryItems}
            pinnedItem={ALL_CATEGORIES_ITEM}
            value={categoryId}
            onChange={handleCategoryChange}
            onSearchChange={handleCategorySearch}
            page={categoryPage}
            pageCount={categories.data?.data.pagination.totalPages ?? 1}
            totalCount={categories.data?.data.pagination.totalDocuments ?? 0}
            onPageChange={setCategoryPage}
            isLoading={categories.isFetching}
            emptyText={
              categories.isError
                ? "The categories could not be loaded"
                : "No categories found"
            }
          />
          <AppFilter
            label="Unit"
            items={MATERIAL_UNIT_FILTER_ITEMS}
            value={unit}
            onChange={handleUnitChange}
          />
          <AppFilter
            label="Status"
            items={MATERIAL_STATUS_FILTER_ITEMS}
            value={status}
            onChange={handleStatusChange}
          />
        </div>

        <SectionCard title="All materials" icon={Package}>
          {isLoadingMaterials ? (
            <AppLoader />
          ) : (
            <AppTable
              columns={columns}
              data={materials}
              serverPagination={{
                page: pagination?.page ?? page,
                pageSize: MATERIALS_PER_PAGE,
                totalCount: pagination?.totalDocuments ?? 0,
                onPageChange: setPage,
                isLoading: isLoadingPage,
              }}
            />
          )}
        </SectionCard>
      </div>

      {isAddOpen && <MaterialDialog onClose={() => setIsAddOpen(false)} />}
    </PageFlexCol>
  );
};

export default MaterialsTab;

// IMPORTS
import { Boxes, Plus } from "lucide-react";
import { useState } from "react";

import AppButton from "@/components/common/AppButton";
import AppFilter from "@/components/common/AppFilter";
import AppIcon from "@/components/common/AppIcon";
import AppLoader from "@/components/common/AppLoader";
import AppSearchBar from "@/components/common/AppSearchBar";
import AppTable from "@/components/common/AppTable";
import PageFlexCol from "@/components/common/PageFlexCol";
import PageHeader from "@/components/common/PageHeader";
import SectionCard from "@/components/common/SectionCard";
import StatusBadge from "@/components/common/StatusBadge";
import {
  MATERIAL_CATEGORIES_PER_PAGE,
  MATERIAL_CATEGORY_STATUS_FILTER_ITEMS,
} from "@/constants/materialCategory";
import { ALL_FILTER } from "@/constants/user";
import { useGetMaterialCategories } from "@/hooks/useMaterialCategoryHook";
import type { MaterialCategory } from "@/response-types/materialCategoryResponseType";
import type { MaterialCategoryStatusFilter } from "@/types/admin";
import type { AppTableColumn } from "@/types/ui";

import MaterialCategoryActionsMenu from "./MaterialCategoryActionsMenu";
import MaterialCategoryDialog from "./MaterialCategoryDialog";

// CMP
const MaterialCategoriesTab = () => {
  // VARS
  const [status, setStatus] =
    useState<MaterialCategoryStatusFilter>(ALL_FILTER);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [isAddOpen, setIsAddOpen] = useState(false);

  const {
    data: response,
    isPending: isLoadingCategories,
    isPlaceholderData: isLoadingPage,
  } = useGetMaterialCategories({
    page,
    limit: MATERIAL_CATEGORIES_PER_PAGE,
    search: search || undefined,
    status: status === ALL_FILTER ? undefined : status,
  });
  const materialCategories = response?.data.materialCategories ?? [];
  const pagination = response?.data.pagination;
  // NOTE: deleting or filtering out the last row of the last page would leave an empty page, so go back to the new last one
  const lastPage = Math.max(pagination?.totalPages ?? page, 1);
  if (!isLoadingPage && page > lastPage) setPage(lastPage);

  const columns: AppTableColumn<MaterialCategory>[] = [
    { key: "title", label: "Title" },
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
      // NOTE: rows are keyed by position, so the menu is keyed by category to keep an open dialog with its own category
      render: (materialCategory) => (
        <MaterialCategoryActionsMenu
          key={materialCategory._id}
          materialCategory={materialCategory}
        />
      ),
    },
  ];

  // FUNCTIONS
  // A new search or filter starts again from the first page
  const handleSearchChange = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  const handleStatusChange = (value: MaterialCategoryStatusFilter) => {
    setStatus(value);
    setPage(1);
  };

  // JSX
  return (
    <PageFlexCol>
      <PageHeader
        pageHeading="Material categories"
        pageDescription="The kinds of material the company uses. Every change is audited."
        pageHeaderRightSection={
          <AppButton
            leftIcon={<AppIcon icon={Plus} inheritColor />}
            onClick={() => setIsAddOpen(true)}
          >
            Add category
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
          <AppFilter
            label="Status"
            items={MATERIAL_CATEGORY_STATUS_FILTER_ITEMS}
            value={status}
            onChange={handleStatusChange}
          />
        </div>

        <SectionCard title="All material categories" icon={Boxes}>
          {isLoadingCategories ? (
            <AppLoader />
          ) : (
            <AppTable
              columns={columns}
              data={materialCategories}
              serverPagination={{
                page: pagination?.page ?? page,
                pageSize: MATERIAL_CATEGORIES_PER_PAGE,
                totalCount: pagination?.totalDocuments ?? 0,
                onPageChange: setPage,
                isLoading: isLoadingPage,
              }}
            />
          )}
        </SectionCard>
      </div>

      {isAddOpen && (
        <MaterialCategoryDialog onClose={() => setIsAddOpen(false)} />
      )}
    </PageFlexCol>
  );
};

export default MaterialCategoriesTab;

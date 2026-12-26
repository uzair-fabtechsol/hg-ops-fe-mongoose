// IMPORTS
import { Plus, Van as VanIcon } from "lucide-react";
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
import { ALL_FILTER } from "@/constants/user";
import {
  ALL_GANGS_ITEM,
  VAN_GANG_OPTIONS_PER_PAGE,
  VAN_STATUS_FILTER_ITEMS,
  VANS_PER_PAGE,
} from "@/constants/van";
import { useGetGangs } from "@/hooks/gangHooks";
import { useGetVans } from "@/hooks/useVanHook";
import type { Van } from "@/response-types/vanResponseType";
import type { VanStatusFilter } from "@/types/admin";
import type { AppTableColumn } from "@/types/ui";

import VanActionsMenu from "./VanActionsMenu";
import VanDialog from "./VanDialog";

// CMP
const VansTab = () => {
  // VARS
  const [status, setStatus] = useState<VanStatusFilter>(ALL_FILTER);
  const [gangId, setGangId] = useState<string>(ALL_FILTER);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [isAddOpen, setIsAddOpen] = useState(false);

  const [gangSearch, setGangSearch] = useState("");
  const [gangPage, setGangPage] = useState(1);
  const gangs = useGetGangs({
    page: gangPage,
    limit: VAN_GANG_OPTIONS_PER_PAGE,
    search: gangSearch || undefined,
    type: "roofing",
    sortBy: "gangCode",
    sortOrder: "asc",
  });
  const gangItems = (gangs.data?.data.gangs ?? []).map(({ _id, gangCode }) => ({
    itemLabel: gangCode,
    itemValue: _id,
  }));

  const {
    data: response,
    isPending: isLoadingVans,
    isPlaceholderData: isLoadingPage,
  } = useGetVans({
    page,
    limit: VANS_PER_PAGE,
    search: search || undefined,
    status: status === ALL_FILTER ? undefined : status,
    gangId: gangId === ALL_FILTER ? undefined : gangId,
  });
  const vans = response?.data.vans ?? [];
  const pagination = response?.data.pagination;
  // NOTE: deleting or filtering out the last row of the last page would leave an empty page, so go back to the new last one
  const lastPage = Math.max(pagination?.totalPages ?? page, 1);
  if (!isLoadingPage && page > lastPage) setPage(lastPage);

  const columns: AppTableColumn<Van>[] = [
    { key: "registrationNumber", label: "Registration" },
    { key: "name", label: "Name" },
    {
      key: "gangDetails",
      label: "Gang",
      render: ({ gangDetails }) => gangDetails?.gangCode ?? "—",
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
      // NOTE: rows are keyed by position, so the menu is keyed by van to keep an open dialog with its own van
      render: (van) => <VanActionsMenu key={van._id} van={van} />,
    },
  ];

  // FUNCTIONS
  // A new search or filter starts again from the first page
  const handleSearchChange = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  const handleStatusChange = (value: VanStatusFilter) => {
    setStatus(value);
    setPage(1);
  };

  const handleGangChange = (value: string) => {
    setGangId(value);
    setPage(1);
  };

  const handleGangSearch = (value: string) => {
    setGangSearch(value);
    setGangPage(1);
  };

  // JSX
  return (
    <PageFlexCol>
      <PageHeader
        pageHeading="Vans"
        pageDescription="The vans that carry material for the roofing gangs. Every change is audited."
        pageHeaderRightSection={
          <AppButton
            leftIcon={<AppIcon icon={Plus} inheritColor />}
            onClick={() => setIsAddOpen(true)}
          >
            Add van
          </AppButton>
        }
      />

      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-end gap-4">
          <AppSearchBar
            placeholder="Name or registration"
            onChange={handleSearchChange}
            className="min-w-56 flex-1"
          />
          <AppSearchFilter
            label="Gang"
            searchPlaceholder="Search gang codes"
            items={gangItems}
            pinnedItem={ALL_GANGS_ITEM}
            value={gangId}
            onChange={handleGangChange}
            onSearchChange={handleGangSearch}
            page={gangPage}
            pageCount={gangs.data?.data.pagination.totalPages ?? 1}
            totalCount={gangs.data?.data.pagination.totalDocuments ?? 0}
            onPageChange={setGangPage}
            isLoading={gangs.isFetching}
            emptyText={
              gangs.isError ? "The gangs could not be loaded" : "No gangs found"
            }
          />
          <AppFilter
            label="Status"
            items={VAN_STATUS_FILTER_ITEMS}
            value={status}
            onChange={handleStatusChange}
          />
        </div>

        <SectionCard title="All vans" icon={VanIcon}>
          {isLoadingVans ? (
            <AppLoader />
          ) : (
            <AppTable
              columns={columns}
              data={vans}
              serverPagination={{
                page: pagination?.page ?? page,
                pageSize: VANS_PER_PAGE,
                totalCount: pagination?.totalDocuments ?? 0,
                onPageChange: setPage,
                isLoading: isLoadingPage,
              }}
            />
          )}
        </SectionCard>
      </div>

      {isAddOpen && <VanDialog onClose={() => setIsAddOpen(false)} />}
    </PageFlexCol>
  );
};

export default VansTab;

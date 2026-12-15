// IMPORTS
import { Users } from "lucide-react";
import { useState } from "react";

import AppFilter from "@/components/common/AppFilter";
import AppLoader from "@/components/common/AppLoader";
import AppSearchBar from "@/components/common/AppSearchBar";
import AppSearchFilter from "@/components/common/AppSearchFilter";
import AppTable from "@/components/common/AppTable";
import SectionCard from "@/components/common/SectionCard";
import {
  ALL_FILTER,
  USERS_PER_PAGE,
  COMPANIES_PER_PAGE,
  USER_ROLE_OPTIONS,
  USER_STATUS_FILTER_ITEMS,
  ALL_COMPANIES_ITEM,
} from "@/constants/user";
import { USER_COLUMNS } from "@/constants/userColumns";
import { useGetCompanies } from "@/hooks/useCompanyHook";
import { useGetUsers } from "@/hooks/useUserHook";
import { cn } from "@/lib/utils";
import type { UserWithCompany } from "@/response-types/userResponseType";
import type {
  UsersTableProps,
  UserStatusFilter,
  UserRoleFilter,
} from "@/types/admin";
import type { AppFilterItem, AppTableColumn } from "@/types/ui";

import UserActionsMenu from "./UserActionsMenu";

// HELPER FUNCTIONS
// NOTE: the table keys its rows by position, so the key here stops one user's open dialog passing to another
const renderUserActionsMenu = (user: UserWithCompany) => (
  <UserActionsMenu key={user.id} user={user} />
);

// The searchable, filtered and paged list of users
// CMP
const UsersTable = ({
  allowedRoles,
  renderActions = renderUserActionsMenu,
  hiddenColumns = [],
  renderSelectedUser,
  selectedUserId,
  onlyInspectors = false,
  title = "All users",
}: UsersTableProps) => {
  // VARS
  const [accountStatus, setAccountStatus] =
    useState<UserStatusFilter>(ALL_FILTER);
  const [role, setRole] = useState<UserRoleFilter>(ALL_FILTER);
  const [companyId, setCompanyId] = useState<string>(ALL_FILTER);
  const [companySearch, setCompanySearch] = useState("");
  const [companyPage, setCompanyPage] = useState(1);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const {
    data: usersResponse,
    isPending: isLoadingUsers,
    isPlaceholderData: isLoadingPage,
  } = useGetUsers({
    page,
    limit: USERS_PER_PAGE,
    search: search || undefined,
    accountStatus: accountStatus === ALL_FILTER ? undefined : accountStatus,
    // "All roles" means all the allowed ones, sent as a list separated by commas
    roles: role === ALL_FILTER ? allowedRoles?.join(",") : role,
    companyId: companyId === ALL_FILTER ? undefined : companyId,
    // NOTE: the API takes only "true" here, so "false" is never sent
    isInspector: onlyInspectors ? "true" : undefined,
  });
  const companies = useGetCompanies({
    page: companyPage,
    limit: COMPANIES_PER_PAGE,
    search: companySearch || undefined,
  });
  const users = usersResponse?.data.users ?? [];
  // NOTE: taken from the latest list, so the details change as soon as the list is loaded again
  const selectedUser = renderSelectedUser
    ? (users.find(({ id }) => id === selectedUserId) ?? users[0])
    : undefined;
  const pagination = usersResponse?.data.pagination;
  const companyPagination = companies.data?.data.pagination;
  // NOTE: deleting the last user of the last page would leave an empty page, so go back to the new last one
  const lastPage = Math.max(pagination?.totalPages ?? page, 1);
  if (!isLoadingPage && page > lastPage) setPage(lastPage);

  const companyItems = (companies.data?.data.companies ?? []).map(
    ({ id, registeredBusinessName }) => ({
      itemLabel: registeredBusinessName,
      itemValue: id,
    }),
  );

  const roleItems: AppFilterItem<UserRoleFilter>[] = [
    { itemLabel: "All roles", itemValue: ALL_FILTER },
    ...USER_ROLE_OPTIONS.filter(
      ({ value }) => !allowedRoles || allowedRoles.includes(value),
    ).map(({ label, value }) => ({ itemLabel: label, itemValue: value })),
  ];

  const columns: AppTableColumn<UserWithCompany>[] = [
    ...USER_COLUMNS.filter(({ key }) => !hiddenColumns.includes(key)),
    { key: "actions", label: "Actions", align: "right", render: renderActions },
  ];

  // FUNCTIONS
  // A new search or filter starts again from the first page
  const handleSearchChange = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  const handleStatusChange = (value: UserStatusFilter) => {
    setAccountStatus(value);
    setPage(1);
  };

  const handleRoleChange = (value: UserRoleFilter) => {
    setRole(value);
    setPage(1);
  };

  const handleCompanyChange = (value: string) => {
    setCompanyId(value);
    setPage(1);
  };

  const handleCompanySearch = (value: string) => {
    setCompanySearch(value);
    setCompanyPage(1);
  };

  // JSX
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end gap-4">
        <AppSearchBar
          placeholder="Name, email or employee ID"
          onChange={handleSearchChange}
          className="min-w-56 flex-1"
        />
        <AppFilter
          label="Account status"
          items={USER_STATUS_FILTER_ITEMS}
          value={accountStatus}
          onChange={handleStatusChange}
        />
        <AppFilter
          label="Role"
          items={roleItems}
          value={role}
          onChange={handleRoleChange}
        />
        <AppSearchFilter
          label="Company"
          searchPlaceholder="Search companies"
          items={companyItems}
          pinnedItem={ALL_COMPANIES_ITEM}
          value={companyId}
          onChange={handleCompanyChange}
          onSearchChange={handleCompanySearch}
          page={companyPage}
          pageCount={companyPagination?.totalPages ?? 1}
          totalCount={companyPagination?.totalDocuments ?? 0}
          onPageChange={setCompanyPage}
          isLoading={companies.isFetching}
          emptyText={
            companies.isError
              ? "The companies could not be loaded"
              : "No companies found"
          }
        />
      </div>

      {/* With user details, they sit on the right of the table on wide screens */}
      <div
        className={cn(
          "grid grid-cols-1 items-start gap-4",
          renderSelectedUser && "lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]",
        )}
      >
        <SectionCard title={title} icon={Users}>
          {isLoadingUsers ? (
            <AppLoader />
          ) : (
            <AppTable
              columns={columns}
              data={users}
              isRowSelected={({ id }) => id === selectedUser?.id}
              serverPagination={{
                page: pagination?.page ?? page,
                pageSize: USERS_PER_PAGE,
                totalCount: pagination?.totalDocuments ?? 0,
                onPageChange: setPage,
                isLoading: isLoadingPage,
              }}
            />
          )}
        </SectionCard>

        {selectedUser && renderSelectedUser?.(selectedUser)}
      </div>
    </div>
  );
};

export default UsersTable;

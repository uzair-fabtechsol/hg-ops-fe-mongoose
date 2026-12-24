// IMPORTS
import { FileText, Plus } from "lucide-react";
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
import {
  CONTRACT_STATUS_FILTER_ITEMS,
  CONTRACTS_PER_PAGE,
} from "@/constants/contract";
import {
  ALL_CLIENTS_ITEM,
  ALL_COMPANIES_ITEM,
  ALL_FILTER,
  COMPANIES_PER_PAGE,
} from "@/constants/user";
import { EMPTY_VALUE } from "@/constants/ui";
import ContractActionsMenu from "@/features/admin/ContractActionsMenu";
import ContractDialog from "@/features/admin/ContractDialog";
import { useGetClients } from "@/hooks/clientHooks";
import { useGetCompanies } from "@/hooks/useCompanyHook";
import { useGetContracts } from "@/hooks/useContractHook";
import type { Contract } from "@/response-types/contractResponseType";
import type { ContractStatusFilter } from "@/types/admin";
import type { AppTableColumn } from "@/types/ui";
import { formatUtcDate } from "@/utils/format";

// CMP
const ContractsTab = () => {
  // VARS
  const [status, setStatus] = useState<ContractStatusFilter>(ALL_FILTER);
  const [clientId, setClientId] = useState<string>(ALL_FILTER);
  const [companyId, setCompanyId] = useState<string>(ALL_FILTER);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [isAddOpen, setIsAddOpen] = useState(false);

  const [clientSearch, setClientSearch] = useState("");
  const [clientPage, setClientPage] = useState(1);
  const clients = useGetClients({
    page: clientPage,
    limit: COMPANIES_PER_PAGE,
    search: clientSearch || undefined,
  });
  const clientItems = (clients.data?.data.clients ?? []).map(
    ({ _id: id, fullName }) => ({ itemLabel: fullName, itemValue: id }),
  );

  const [companySearch, setCompanySearch] = useState("");
  const [companyPage, setCompanyPage] = useState(1);
  const companies = useGetCompanies({
    page: companyPage,
    limit: COMPANIES_PER_PAGE,
    search: companySearch || undefined,
  });
  const companyItems = (companies.data?.data.companies ?? []).map(
    ({ _id: id, registeredBusinessName }) => ({
      itemLabel: registeredBusinessName,
      itemValue: id,
    }),
  );

  const {
    data: contractsResponse,
    isPending: isLoadingContracts,
    isPlaceholderData: isLoadingPage,
  } = useGetContracts({
    page,
    limit: CONTRACTS_PER_PAGE,
    search: search || undefined,
    status: status === ALL_FILTER ? undefined : status,
    clientId: clientId === ALL_FILTER ? undefined : clientId,
    companyId: companyId === ALL_FILTER ? undefined : companyId,
  });
  const contracts = contractsResponse?.data.contracts ?? [];
  const pagination = contractsResponse?.data.pagination;
  // NOTE: filtering out the last contract of the last page would leave an empty page, so go back to the new last one
  const lastPage = Math.max(pagination?.totalPages ?? page, 1);
  if (!isLoadingPage && page > lastPage) setPage(lastPage);

  // FUNCTIONS
  // A new search or filter starts again from the first page
  const handleSearchChange = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  const handleStatusChange = (value: ContractStatusFilter) => {
    setStatus(value);
    setPage(1);
  };

  const handleClientChange = (value: string) => {
    setClientId(value);
    setPage(1);
  };

  const handleClientSearch = (value: string) => {
    setClientSearch(value);
    setClientPage(1);
  };

  const handleCompanyChange = (value: string) => {
    setCompanyId(value);
    setPage(1);
  };

  const handleCompanySearch = (value: string) => {
    setCompanySearch(value);
    setCompanyPage(1);
  };

  const columns: AppTableColumn<Contract>[] = [
    {
      key: "title",
      label: "Contract",
      render: ({ title, code, reference, description }) => (
        <div className="flex flex-col">
          <span className="font-semibold">{title}</span>
          <span className="text-muted-foreground">
            {code} · {reference}
          </span>
          <span className="text-muted-foreground">{description}</span>
        </div>
      ),
    },
    {
      key: "clientDetails",
      label: "Client",
      render: ({ clientDetails }) => clientDetails?.fullName ?? EMPTY_VALUE,
    },
    {
      key: "companyDetails",
      label: "Company",
      render: ({ companyDetails }) =>
        companyDetails?.registeredBusinessName ?? EMPTY_VALUE,
    },
    {
      key: "term",
      label: "Term",
      render: ({ startDate, endDate }) =>
        `${formatUtcDate(startDate)} – ${formatUtcDate(endDate)}`,
    },
    {
      key: "sorLines",
      label: "SOR lines",
      render: ({ sorLines }) => sorLines.length,
    },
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
      // NOTE: the table keys its rows by position, so the key here stops one contract's open dialog passing to another
      render: (contract) => (
        <ContractActionsMenu key={contract._id} contract={contract} />
      ),
    },
  ];

  // JSX
  return (
    <PageFlexCol>
      <PageHeader
        pageHeading="Contracts"
        pageDescription="Contract reference, client, company and the SOR lines it prices."
        pageHeaderRightSection={
          <AppButton
            leftIcon={<AppIcon icon={Plus} inheritColor />}
            onClick={() => setIsAddOpen(true)}
          >
            Add contract
          </AppButton>
        }
      />

      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-end gap-4">
          <AppSearchBar
            placeholder="Code, title, reference or description"
            onChange={handleSearchChange}
            className="min-w-56 flex-1"
          />
          <AppFilter
            label="Status"
            items={CONTRACT_STATUS_FILTER_ITEMS}
            value={status}
            onChange={handleStatusChange}
          />
          <AppSearchFilter
            label="Client"
            searchPlaceholder="Search clients"
            items={clientItems}
            pinnedItem={ALL_CLIENTS_ITEM}
            value={clientId}
            onChange={handleClientChange}
            onSearchChange={handleClientSearch}
            page={clientPage}
            pageCount={clients.data?.data.pagination.totalPages ?? 1}
            totalCount={clients.data?.data.pagination.totalDocuments ?? 0}
            onPageChange={setClientPage}
            isLoading={clients.isFetching}
            emptyText={
              clients.isError
                ? "The clients could not be loaded"
                : "No clients found"
            }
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
            pageCount={companies.data?.data.pagination.totalPages ?? 1}
            totalCount={companies.data?.data.pagination.totalDocuments ?? 0}
            onPageChange={setCompanyPage}
            isLoading={companies.isFetching}
            emptyText={
              companies.isError
                ? "The companies could not be loaded"
                : "No companies found"
            }
          />
        </div>

        <SectionCard title="All contracts" icon={FileText}>
          {isLoadingContracts ? (
            <AppLoader />
          ) : (
            <AppTable
              columns={columns}
              data={contracts}
              serverPagination={{
                page: pagination?.page ?? page,
                pageSize: CONTRACTS_PER_PAGE,
                totalCount: pagination?.totalDocuments ?? 0,
                onPageChange: setPage,
                isLoading: isLoadingPage,
              }}
            />
          )}
        </SectionCard>
      </div>

      {isAddOpen && <ContractDialog open onClose={() => setIsAddOpen(false)} />}
    </PageFlexCol>
  );
};

export default ContractsTab;

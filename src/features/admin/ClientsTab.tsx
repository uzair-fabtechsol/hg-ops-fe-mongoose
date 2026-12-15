// IMPORTS
import { Building2, Plus } from "lucide-react";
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
import { Badge } from "@/components/ui/badge";
import {
  CLIENT_STATUS_FILTER_ITEMS,
  CLIENT_TYPE_FILTER_ITEMS,
  CLIENT_TYPE_OPTIONS,
  CLIENTS_PER_PAGE,
} from "@/constants/client";
import { ALL_FILTER } from "@/constants/user";
import { useGetClients } from "@/hooks/clientHooks";
import ClientActionsMenu from "@/features/admin/ClientActionsMenu";
import ClientFormDialog from "@/features/admin/ClientFormDialog";
import type { Client } from "@/response-types/clientResponseType";
import type { ClientStatusFilter, ClientTypeFilter } from "@/types/admin";
import type { AppTableColumn } from "@/types/ui";

// HELPER FUNCTIONS
const getClientTypeLabel = (clientType: Client["clientType"]) =>
  CLIENT_TYPE_OPTIONS.find(({ value }) => value === clientType)?.label ??
  clientType;

// CMP
const ClientsTab = () => {
  // VARS
  const [clientType, setClientType] = useState<ClientTypeFilter>(ALL_FILTER);
  const [status, setStatus] = useState<ClientStatusFilter>(ALL_FILTER);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [isAddOpen, setIsAddOpen] = useState(false);

  const {
    data: clientsResponse,
    isPending: isLoadingClients,
    isPlaceholderData: isLoadingPage,
  } = useGetClients({
    page,
    limit: CLIENTS_PER_PAGE,
    search: search || undefined,
    clientType: clientType === ALL_FILTER ? undefined : clientType,
    status: status === ALL_FILTER ? undefined : status,
  });
  const clients = clientsResponse?.data.clients ?? [];
  const pagination = clientsResponse?.data.pagination;
  // NOTE: deleting or filtering out the last client of the last page would leave an empty page, so go back to the new last one
  const lastPage = Math.max(pagination?.totalPages ?? page, 1);
  if (!isLoadingPage && page > lastPage) setPage(lastPage);

  // FUNCTIONS
  // A new search or filter starts again from the first page
  const handleSearchChange = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  const handleClientTypeChange = (value: ClientTypeFilter) => {
    setClientType(value);
    setPage(1);
  };

  const handleStatusChange = (value: ClientStatusFilter) => {
    setStatus(value);
    setPage(1);
  };

  const columns: AppTableColumn<Client>[] = [
    {
      key: "fullName",
      label: "Client",
      render: ({ fullName, registeredBusinessName, companyNumber }) => (
        <div className="flex flex-col">
          <span className="font-semibold">{fullName}</span>
          {registeredBusinessName && (
            <span className="text-muted-foreground">
              {registeredBusinessName}
              {companyNumber && ` (${companyNumber})`}
            </span>
          )}
        </div>
      ),
    },
    {
      key: "clientType",
      label: "Type",
      render: (client) => (
        <Badge variant="secondary">
          {getClientTypeLabel(client.clientType)}
        </Badge>
      ),
    },
    { key: "email", label: "Email" },
    { key: "phone", label: "Phone" },
    {
      key: "source",
      label: "Source",
      render: ({ source }) =>
        source.type === "platform" ? (
          <div className="flex flex-col">
            <span>{source.platformName}</span>
            <span className="text-muted-foreground">
              {source.platformReference}
            </span>
          </div>
        ) : (
          <span>Private</span>
        ),
    },
    {
      key: "companyDetails",
      label: "Companies",
      render: ({ companyDetails }) => (
        <div className="flex flex-col">
          {companyDetails.map(({ _id: id, registeredBusinessName }) => (
            <span key={id}>{registeredBusinessName}</span>
          ))}
        </div>
      ),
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
      // NOTE: rows are keyed by position, so the menu is keyed by client to keep an open dialog with its own client
      render: (client) => (
        <ClientActionsMenu key={client._id} client={client} />
      ),
    },
  ];

  // JSX
  return (
    <PageFlexCol>
      <PageHeader
        pageHeading="Clients"
        pageDescription="Add and manage clients. Contracts and SOR price lists hang off each client. Every change is audited."
        pageHeaderRightSection={
          <AppButton
            leftIcon={<AppIcon icon={Plus} inheritColor />}
            onClick={() => setIsAddOpen(true)}
          >
            Add client
          </AppButton>
        }
      />

      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-end gap-4">
          <AppSearchBar
            placeholder="Name, email, business name or company number"
            onChange={handleSearchChange}
            className="min-w-56 flex-1"
          />
          <AppFilter
            label="Client type"
            items={CLIENT_TYPE_FILTER_ITEMS}
            value={clientType}
            onChange={handleClientTypeChange}
          />
          <AppFilter
            label="Status"
            items={CLIENT_STATUS_FILTER_ITEMS}
            value={status}
            onChange={handleStatusChange}
          />
        </div>

        <SectionCard title="All clients" icon={Building2}>
          {isLoadingClients ? (
            <AppLoader />
          ) : (
            <AppTable
              columns={columns}
              data={clients}
              serverPagination={{
                page: pagination?.page ?? page,
                pageSize: CLIENTS_PER_PAGE,
                totalCount: pagination?.totalDocuments ?? 0,
                onPageChange: setPage,
                isLoading: isLoadingPage,
              }}
            />
          )}
        </SectionCard>
      </div>

      <ClientFormDialog open={isAddOpen} onClose={() => setIsAddOpen(false)} />
    </PageFlexCol>
  );
};

export default ClientsTab;

// IMPORTS
import { CloudOff, Download, Eye, ScrollText } from "lucide-react";
import { useState } from "react";

import AppButton from "@/components/common/AppButton";
import AppDropDownMenu from "@/components/common/AppDropDownMenu";
import AppFilter from "@/components/common/AppFilter";
import AppIcon from "@/components/common/AppIcon";
import AppLoader from "@/components/common/AppLoader";
import AppSearchBar from "@/components/common/AppSearchBar";
import AppSearchFilter from "@/components/common/AppSearchFilter";
import AppTable from "@/components/common/AppTable";
import EmptyState from "@/components/common/EmptyState";
import PageFlexCol from "@/components/common/PageFlexCol";
import PageHeader from "@/components/common/PageHeader";
import SectionCard from "@/components/common/SectionCard";
import {
  ACTORS_PER_PAGE,
  ALL,
  ALL_ACTORS_ITEM,
  AREA_FILTER_ITEMS,
  AUDIT_LOGS_PER_PAGE,
} from "@/constants/auditLog";
import { AUDIT_LOG_COLUMNS } from "@/constants/auditLogColumns";
import { useExportAuditLogs, useGetAuditLogs } from "@/hooks/useAuditLogHook";
import { useGetUsers } from "@/hooks/useUserHook";
import type {
  AuditLog,
  AuditLogArea,
} from "@/response-types/auditLogResponseType";
import type { AppTableColumn } from "@/types/ui";

import AuditLogDetailDialog from "./AuditLogDetailDialog";

// CMP
const AuditLogTab = () => {
  // VARS
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [area, setArea] = useState<AuditLogArea | typeof ALL>(ALL);
  const [actorUserId, setActorUserId] = useState<string>(ALL);
  const [actorSearch, setActorSearch] = useState("");
  const [actorPage, setActorPage] = useState(1);
  const [selectedLog, setSelectedLog] = useState<AuditLog | null>(null);
  const { mutate: downloadAuditLogs, isPending: isExporting } =
    useExportAuditLogs();

  const actors = useGetUsers({
    page: actorPage,
    limit: ACTORS_PER_PAGE,
    search: actorSearch || undefined,
  });
  const actorItems = (actors.data?.data.users ?? []).map(
    ({ _id: id, fullName }) => ({ itemLabel: fullName, itemValue: id }),
  );

  const {
    data: auditLogsResponse,
    isPending,
    isError,
    isPlaceholderData,
    refetch,
  } = useGetAuditLogs({
    page,
    limit: AUDIT_LOGS_PER_PAGE,
    search: search || undefined,
    area: area === ALL ? undefined : area,
    actorUserId: actorUserId === ALL ? undefined : actorUserId,
  });

  const auditLogs = auditLogsResponse?.data.auditLogs ?? [];
  const pagination = auditLogsResponse?.data.pagination;

  // FUNCTIONS
  const handleSearchChange = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  const handleAreaChange = (value: AuditLogArea | typeof ALL) => {
    setArea(value);
    setPage(1);
  };

  const handleActorChange = (value: string) => {
    setActorUserId(value);
    setPage(1);
  };

  const handleActorSearch = (value: string) => {
    setActorSearch(value);
    setActorPage(1);
  };

  const handleExport = () => downloadAuditLogs();

  const columnsWithActions: AppTableColumn<AuditLog>[] = [
    ...AUDIT_LOG_COLUMNS,
    {
      key: "id",
      label: "Actions",
      render: (row) => (
        <AppDropDownMenu
          label={`Actions for ${row.action}`}
          items={[
            {
              label: "View details",
              icon: Eye,
              onSelect: () => setSelectedLog(row),
            },
          ]}
        />
      ),
    },
  ];

  // JSX
  return (
    <PageFlexCol>
      <PageHeader
        pageHeading="Audit log"
        pageDescription="Every administrator and system action is recorded. Entries cannot be edited or deleted."
        pageHeaderRightSection={
          <AppButton
            leftIcon={<AppIcon icon={Download} inheritColor />}
            onClick={handleExport}
            loading={isExporting}
          >
            Export Audit Logs
          </AppButton>
        }
      />

      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-end gap-4">
          <AppSearchBar
            placeholder="Action or description"
            onChange={handleSearchChange}
            className="min-w-56 flex-1"
          />
          <AppFilter
            label="Area"
            items={AREA_FILTER_ITEMS}
            value={area}
            onChange={handleAreaChange}
          />
          <AppSearchFilter
            label="Actor"
            searchPlaceholder="Search users"
            items={actorItems}
            pinnedItem={ALL_ACTORS_ITEM}
            value={actorUserId}
            onChange={handleActorChange}
            onSearchChange={handleActorSearch}
            page={actorPage}
            pageCount={actors.data?.data.pagination.totalPages ?? 1}
            totalCount={actors.data?.data.pagination.totalDocuments ?? 0}
            onPageChange={setActorPage}
            isLoading={actors.isFetching}
            emptyText={
              actors.isError
                ? "The users could not be loaded"
                : "No users found"
            }
          />
        </div>

        {isPending ? (
          <AppLoader />
        ) : isError ? (
          <EmptyState
            icon={CloudOff}
            title="The audit log could not be loaded"
            description="Check your connection and try again."
            action={<AppButton onClick={() => refetch()}>Retry</AppButton>}
          />
        ) : (
          <SectionCard title="Entries" icon={ScrollText}>
            <AppTable
              columns={columnsWithActions}
              data={auditLogs}
              serverPagination={{
                page,
                pageSize: AUDIT_LOGS_PER_PAGE,
                totalCount: pagination?.totalDocuments ?? 0,
                onPageChange: setPage,
                isLoading: isPending || isPlaceholderData,
              }}
            />
          </SectionCard>
        )}
      </div>

      {selectedLog && (
        <AuditLogDetailDialog
          open={selectedLog !== null}
          auditLog={selectedLog}
          onClose={() => setSelectedLog(null)}
        />
      )}
    </PageFlexCol>
  );
};

export default AuditLogTab;

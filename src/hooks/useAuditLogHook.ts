// IMPORTS
import { keepPreviousData, useMutation, useQuery } from "@tanstack/react-query";

import { toast } from "@/components/ui/toast";
import { exportAuditLogs, getAuditLogs } from "@/services/auditLogService";
import type { GetAuditLogsQueryParams } from "@/response-types/auditLogResponseType";
import { handleApiError } from "@/utils/apiError";
import { downloadBlobFile } from "@/utils/file";

// CONSTANTS
export const AUDIT_LOG_KEYS = {
  all: ["auditLogs"],
  list: ["auditLogs", "list"],
  export: ["auditLogs", "export"],
} as const;

// NOTE: errors are shown by the query cache in src/lib/queryClient.ts, so a query has no error handling of its own
// FUNCTION
export const useGetAuditLogs = (query: GetAuditLogsQueryParams = {}) =>
  useQuery({
    queryKey: [...AUDIT_LOG_KEYS.list, query],
    queryFn: () => getAuditLogs(query),
    placeholderData: keepPreviousData,
  });

// FUNCTION
export const useExportAuditLogs = () =>
  useMutation({
    mutationKey: AUDIT_LOG_KEYS.export,
    mutationFn: exportAuditLogs,
    onSuccess: (file) => {
      downloadBlobFile("audit-logs.csv", file);
      toast.add({ type: "success", title: "Audit log CSV downloaded" });
    },
    onError: (error) => {
      handleApiError(error);
    },
  });

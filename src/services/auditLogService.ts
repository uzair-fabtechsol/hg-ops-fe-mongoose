// IMPORTS
import { axiosClient } from "@/lib/axios";
import type {
  ExportAuditLogsResponse,
  GetAuditLogsQueryParams,
  GetAuditLogsResponse,
} from "@/response-types/auditLogResponseType";

// TYPES
type Success<Response> = Extract<Response, { status: "success" }>;

// NOTE: GET /audit-logs
// FUNCTION
export const getAuditLogs = async (query: GetAuditLogsQueryParams) => {
  const response = await axiosClient.get<Success<GetAuditLogsResponse>>(
    "/audit-logs",
    { params: query },
  );

  return response.data;
};

// NOTE: GET /audit-logs/export
// FUNCTION
export const exportAuditLogs = async () => {
  const response = await axiosClient.get<ExportAuditLogsResponse>(
    "/audit-logs/export",
    { responseType: "blob" },
  );

  return response.data;
};

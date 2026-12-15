import type { AuditLog } from "@/response-types/auditLogResponseType";

export type AuditLogDetailDialogProps = {
  open: boolean;
  auditLog: AuditLog;
  onClose: () => void;
};

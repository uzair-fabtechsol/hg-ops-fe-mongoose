// IMPORTS
import { ScrollText } from "lucide-react";

import AppDialog from "@/components/common/AppDialog";
import { formatTimeOfDay } from "@/utils/date";
import type { AuditLogDetailDialogProps } from "@/types/auditLog";

// CMP
const AuditLogDetailDialog = ({
  open,
  auditLog,
  onClose,
}: AuditLogDetailDialogProps) => {
  // VARS
  const actor = auditLog.actorUserDetails
    ? `${auditLog.actorUserDetails.fullName} (${auditLog.actorUserDetails.role})`
    : "System";

  const createdAt = new Date(auditLog.createdAt);
  const day = createdAt.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
  const when = `${day}, ${formatTimeOfDay(createdAt, { timeZone: "UTC" })}`;

  // FUNCTIONS

  // JSX
  return (
    <AppDialog
      open={open}
      onClose={onClose}
      icon={ScrollText}
      title="Audit log entry"
      description={auditLog.action}
    >
      <div className="grid gap-3 sm:grid-cols-2">
        {[
          { label: "When", value: when },
          { label: "Actor", value: actor },
          { label: "Area", value: auditLog.area },
          { label: "Action", value: auditLog.action },
          { label: "Description", value: auditLog.description },
        ].map(({ label, value }) => (
          <div
            key={label}
            className={`rounded-sm border border-primary/30 bg-primary/5 p-4 ${label === "Description" ? "sm:col-span-2" : ""}`}
          >
            <p className="mb-1 text-xs font-medium tracking-wider text-primary-light uppercase">
              {label}
            </p>
            <p className="break-words font-semibold">{value}</p>
          </div>
        ))}
      </div>
    </AppDialog>
  );
};

export default AuditLogDetailDialog;

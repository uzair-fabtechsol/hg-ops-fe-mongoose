// IMPORTS
import { Badge } from "@/components/ui/badge";
import type { AuditLog } from "@/response-types/auditLogResponseType";
import type { AppTableColumn } from "@/types/ui";

// CONSTANTS
export const AUDIT_LOG_COLUMNS: AppTableColumn<AuditLog>[] = [
  {
    key: "createdAt",
    label: "When",
    render: ({ createdAt }) => (
      <span className="whitespace-nowrap text-muted-foreground">
        {new Date(createdAt).toLocaleString("en-GB", {
          day: "numeric",
          month: "short",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
          timeZone: "UTC",
        })}
      </span>
    ),
  },
  {
    key: "actorUserDetails",
    label: "Actor",
    render: ({ actorUserDetails }) =>
      actorUserDetails ? actorUserDetails.fullName : "System",
  },
  {
    key: "area",
    label: "Area",
    render: ({ area }) => <Badge variant="secondary">{area}</Badge>,
  },
  {
    key: "action",
    label: "Action",
    render: ({ action }) => <span className="font-semibold">{action}</span>,
  },
  {
    key: "description",
    label: "Description",
    render: ({ description }) => (
      <span className="max-w-xs truncate block" title={description}>
        {description}
      </span>
    ),
  },
];

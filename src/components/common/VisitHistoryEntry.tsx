// IMPORTS
import StatusBadge from "@/components/common/StatusBadge";
import VisitHistoryValue from "@/components/common/VisitHistoryValue";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { EMPTY_VALUE } from "@/constants/ui";
import {
  VISIT_HISTORY_ACTIONS,
  VISIT_HISTORY_COLUMNS,
} from "@/constants/visitHistory";
import type { VisitHistoryEntryProps } from "@/types/shared";
import { camelToTitleCase, formatDateTime } from "@/utils/format";
import { getHistoryFieldLabel, getHistoryValue } from "@/utils/visitHistory";

// One history entry. Every entry has the same parts, with a dash for a value it does not have
// CMP
const VisitHistoryEntry = ({ entry }: VisitHistoryEntryProps) => {
  // VARS
  const { action, changes, reason, byUserDetails, createdAt } = entry;
  const details = [
    { label: "Done by", value: byUserDetails?.fullName },
    { label: "Employee ID", value: byUserDetails?.employeeId },
    {
      label: "Role",
      value: byUserDetails && camelToTitleCase(byUserDetails.role),
    },
    { label: "Reason", value: reason },
  ];

  // FUNCTIONS

  // JSX
  return (
    <li className="overflow-hidden rounded-lg border">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b bg-muted/40 px-4 py-2.5">
        <StatusBadge {...VISIT_HISTORY_ACTIONS[action]} />
        <span className="text-muted-foreground">
          {formatDateTime(createdAt)}
        </span>
      </div>

      <dl className="grid grid-cols-2 gap-4 border-b px-4 py-3 lg:grid-cols-4">
        {details.map(({ label, value }) => (
          <div key={label} className="min-w-0">
            <dt className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              {label}
            </dt>
            <dd className="font-medium wrap-break-word">
              {value || EMPTY_VALUE}
            </dd>
          </div>
        ))}
      </dl>

      <Table className="min-w-160 table-fixed">
        <TableHeader>
          <TableRow>
            {VISIT_HISTORY_COLUMNS.map(({ label, className }) => (
              <TableHead key={label} className={className}>
                {label}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {changes.length === 0 && (
            <TableRow>
              {VISIT_HISTORY_COLUMNS.map(({ label }) => (
                <TableCell key={label} className="px-4">
                  {EMPTY_VALUE}
                </TableCell>
              ))}
            </TableRow>
          )}
          {changes.map((change, index) => {
            const label = getHistoryFieldLabel(change.field);

            return (
              <TableRow
                key={`${change.field}-${change.itemId}-${index}`}
                className="*:px-4 *:align-top *:whitespace-normal"
              >
                <TableCell className="font-medium wrap-break-word">
                  {label}
                </TableCell>
                <TableCell className="wrap-break-word">
                  {change.itemLabel || EMPTY_VALUE}
                </TableCell>
                <TableCell>
                  <VisitHistoryValue
                    value={getHistoryValue(change.field, change.from)}
                    title={label}
                  />
                </TableCell>
                <TableCell>
                  <VisitHistoryValue
                    value={getHistoryValue(change.field, change.to)}
                    title={label}
                  />
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </li>
  );
};

export default VisitHistoryEntry;

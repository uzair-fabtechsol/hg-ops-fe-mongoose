// IMPORTS
import { Check, List } from "lucide-react";

import SectionCard from "@/components/common/SectionCard";
import StatusBadge from "@/components/common/StatusBadge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemTitle,
} from "@/components/ui/item";
import { SCAF_OP_GANG_LABEL } from "@/dummy-data/scaf-op/inspection";
import { cn } from "@/lib/utils";
import type { ScafOpInspectionScaffold } from "@/types/scafOp";
import type { StatusBadgeItem } from "@/types/ui";

// TYPES
type InspectScaffoldListProps = {
  scaffolds: ScafOpInspectionScaffold[];
  selectedId: string | null;
  onSelect: (id: string) => void;
};

// HELPER FUNCTIONS
const getStatus = ({
  hasPendingReport,
  daysUntilDue,
}: ScafOpInspectionScaffold): StatusBadgeItem => {
  if (hasPendingReport)
    return { label: "Report with the Controller", tone: "neutral" };

  if (daysUntilDue < 0)
    return { label: `Overdue ${-daysUntilDue} d`, tone: "danger" };

  if (daysUntilDue === 0) return { label: "Due today", tone: "warning" };

  if (daysUntilDue === 1) return { label: "Due tomorrow", tone: "warning" };

  return { label: `Due in ${daysUntilDue} d`, tone: "success" };
};

// The scaffolds of the gang with their due date. Scaffolds that the Controller allocated come first.
// CMP CMP CMP
const InspectScaffoldList = ({
  scaffolds,
  selectedId,
  onSelect,
}: InspectScaffoldListProps) => {
  // VARS
  const allocated = scaffolds.filter(
    ({ allocatedTo, hasPendingReport }) => allocatedTo && !hasPendingReport,
  );

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <SectionCard
      title="Scaffolds to inspect"
      icon={List}
      action={
        <span className="text-muted-foreground">gang {SCAF_OP_GANG_LABEL}</span>
      }
    >
      <div className="flex flex-col gap-3">
        {allocated.length > 0 && (
          <Alert variant="info">
            <Check />
            <AlertDescription>
              <b>
                {allocated.length} inspection
                {allocated.length > 1 ? "s" : ""} allocated by the Controller:
              </b>{" "}
              {allocated
                .map(({ id, allocatedTo }) => `${id} to ${allocatedTo}`)
                .join(", ")}
              . They are listed first.
            </AlertDescription>
          </Alert>
        )}

        {scaffolds.length === 0 && (
          <p className="text-muted-foreground">
            No live scaffolds for {SCAF_OP_GANG_LABEL}.
          </p>
        )}

        {scaffolds.map((scaffold) => {
          const { id, address, lastInspected, dueDate, allocatedTo } = scaffold;

          return (
            <Item
              key={id}
              variant="outline"
              className={cn(
                "cursor-pointer bg-card p-4",
                id === selectedId && "border-primary ring-2 ring-primary/20",
              )}
              render={
                <button
                  type="button"
                  aria-pressed={id === selectedId}
                  onClick={() => onSelect(id)}
                />
              }
            >
              <ItemContent className="gap-0.5">
                <ItemTitle className="font-semibold">
                  {id} · {address}
                </ItemTitle>
                <ItemDescription>
                  Last inspected {lastInspected} · due {dueDate}
                  {allocatedTo && ` · Allocated to ${allocatedTo}`}
                </ItemDescription>
              </ItemContent>
              <ItemActions>
                <StatusBadge {...getStatus(scaffold)} />
              </ItemActions>
            </Item>
          );
        })}
      </div>
    </SectionCard>
  );
};

export default InspectScaffoldList;

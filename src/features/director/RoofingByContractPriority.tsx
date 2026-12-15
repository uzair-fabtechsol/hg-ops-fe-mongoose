// IMPORTS
import { House } from "lucide-react";

import AppTable from "@/components/common/AppTable";
import SectionCard from "@/components/common/SectionCard";
import { STATUS_TEXT_CLASSES } from "@/constants/ui";
import { ROOFING_BY_CONTRACT_PRIORITY } from "@/dummy-data/director/needsAttention";
import { cn } from "@/lib/utils";
import type { ContractPriorityRow } from "@/types/director";
import type { AppTableColumn, StatusTone } from "@/types/ui";

// HELPER FUNCTIONS
const renderCount = (count: number, tone: StatusTone = "neutral") => (
  <span className={cn("font-semibold", STATUS_TEXT_CLASSES[tone])}>
    {count}
  </span>
);

// CONSTANTS
const COLUMNS: AppTableColumn<ContractPriorityRow>[] = [
  {
    key: "category",
    label: "Category",
    render: ({ category }) => <span className="font-semibold">{category}</span>,
  },
  {
    key: "live",
    label: "Live",
    align: "center",
    render: ({ live }) => renderCount(live),
  },
  {
    key: "scheduled",
    label: "Scheduled",
    align: "center",
    render: ({ scheduled }) => renderCount(scheduled),
  },
  {
    key: "unallocated",
    label: "Unallocated",
    align: "center",
    render: ({ unallocated, unallocatedTone }) =>
      renderCount(unallocated, unallocatedTone),
  },
  {
    key: "overdue",
    label: "Overdue",
    align: "center",
    render: ({ overdue, overdueTone }) => renderCount(overdue, overdueTone),
  },
];

// CMP CMP CMP
const RoofingByContractPriority = () => {
  // VARS

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <SectionCard
      title="Roofing by contract priority"
      icon={House}
      action={
        <span className="text-primary-light">
          24-hour, complaint, 7-day, 28-day
        </span>
      }
    >
      <div className="flex flex-col gap-3">
        <AppTable columns={COLUMNS} data={ROOFING_BY_CONTRACT_PRIORITY} />
        <p className="text-muted-foreground">
          Unallocated and overdue counts turn red when a deadline is at risk.
          Open Jobs in the planner to allocate.
        </p>
      </div>
    </SectionCard>
  );
};

export default RoofingByContractPriority;

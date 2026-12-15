// IMPORTS
import { Users } from "lucide-react";

import AppTable from "@/components/common/AppTable";
import SectionCard from "@/components/common/SectionCard";
import StatusBadge from "@/components/common/StatusBadge";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { OPERATIVES, OPERATIVES_SUMMARY } from "@/dummy-data/director/teams";
import type { OperativeRow } from "@/types/director";
import type { AppTableColumn } from "@/types/ui";

// CONSTANTS
const COLUMNS: AppTableColumn<OperativeRow>[] = [
  {
    key: "name",
    label: "Operative",
    render: ({ name, role }) => (
      <div className="flex flex-col">
        <span className="font-semibold">{name}</span>
        {role && <span className="text-muted-foreground">{role}</span>}
      </div>
    ),
  },
  {
    key: "gang",
    label: "Gang",
    render: ({ gang }) => <Badge variant="secondary">{gang}</Badge>,
  },
  {
    key: "status",
    label: "Status",
    render: ({ status }) => <StatusBadge {...status} />,
  },
  { key: "activeJob", label: "Active job" },
  {
    key: "since",
    label: "Since",
    render: ({ since }) => (
      <span className="text-muted-foreground">{since}</span>
    ),
  },
];

// CMP CMP CMP
const OperativesAndActiveJobs = () => {
  // VARS

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <SectionCard title="Operatives & active jobs" icon={Users}>
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap gap-2">
          {OPERATIVES_SUMMARY.map((item) => (
            <StatusBadge key={item.label} {...item} />
          ))}
        </div>

        <ScrollArea className="h-96">
          <AppTable columns={COLUMNS} data={OPERATIVES} />
        </ScrollArea>

        <p className="text-muted-foreground">
          Names are visible to directors only. Pay and cost are never shown
          here.
        </p>
      </div>
    </SectionCard>
  );
};

export default OperativesAndActiveJobs;

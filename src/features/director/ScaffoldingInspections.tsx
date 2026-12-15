// IMPORTS
import { Shield } from "lucide-react";

import AppTable from "@/components/common/AppTable";
import MetricGrid from "@/components/common/MetricGrid";
import SectionCard from "@/components/common/SectionCard";
import StatusBadge from "@/components/common/StatusBadge";
import { Badge } from "@/components/ui/badge";
import {
  SCAFFOLD_INSPECTION_SUMMARY,
  SCAFFOLD_INSPECTIONS,
} from "@/dummy-data/director/needsAttention";
import type { ScaffoldInspectionRow } from "@/types/director";
import type { AppTableColumn } from "@/types/ui";

// CONSTANTS
const COLUMNS: AppTableColumn<ScaffoldInspectionRow>[] = [
  {
    key: "scaffold",
    label: "Scaffold",
    render: ({ scaffold }) => <span className="font-semibold">{scaffold}</span>,
  },
  { key: "site", label: "Site" },
  { key: "gang", label: "Gang" },
  {
    key: "lastInspected",
    label: "Last inspected",
    render: ({ lastInspected, result }) => (
      <div className="flex items-center gap-2">
        {lastInspected}
        {result === "pass" ? (
          <Badge variant="success">Pass</Badge>
        ) : (
          <Badge variant="danger">Fail</Badge>
        )}
      </div>
    ),
  },
  { key: "nextDue", label: "Next due" },
  {
    key: "status",
    label: "Status",
    render: ({ status }) => <StatusBadge {...status} />,
  },
];

// CMP CMP CMP
const ScaffoldingInspections = () => {
  // VARS

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <SectionCard
      title="Scaffolding 7-day inspections"
      icon={Shield}
      action={
        <span className="text-primary-light">
          every live scaffold is inspected at least every 7 days
        </span>
      }
    >
      <div className="flex flex-col gap-3">
        <MetricGrid items={SCAFFOLD_INSPECTION_SUMMARY} columns={5} />
        <AppTable columns={COLUMNS} data={SCAFFOLD_INSPECTIONS} />
        <p className="text-muted-foreground">
          Read only for directors. The Scaff-Ops Controller records inspections;
          a failed or overdue inspection sets Do Not Use.
        </p>
      </div>
    </SectionCard>
  );
};

export default ScaffoldingInspections;

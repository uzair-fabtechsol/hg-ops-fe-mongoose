// IMPORTS
import { Shield } from "lucide-react";

import AppTable from "@/components/common/AppTable";
import CardGrid from "@/components/common/CardGrid";
import EmptyState from "@/components/common/EmptyState";
import SectionCard from "@/components/common/SectionCard";
import StatusBadge from "@/components/common/StatusBadge";
import { Card, CardContent } from "@/components/ui/card";
import type { JobDetailData, OperativeEvent } from "@/types/planner";
import type { AppTableColumn } from "@/types/ui";

// TYPES
type JobDetailAuditTabProps = {
  job: JobDetailData;
};

// CONSTANTS
const COLUMNS: AppTableColumn<OperativeEvent>[] = [
  { key: "when", label: "When" },
  { key: "who", label: "Who" },
  { key: "action", label: "Action" },
  { key: "detail", label: "Detail" },
  {
    key: "source",
    label: "Source",
    render: ({ source }) => (
      <StatusBadge
        label={source.toUpperCase()}
        tone={source === "Tablet" ? "success" : "neutral"}
      />
    ),
  },
];

// CMP CMP CMP
const JobDetailAuditTab = ({ job }: JobDetailAuditTabProps) => {
  // VARS

  // FUNCTIONS

  // JSX JSX JSX
  if (job.operativeEvents.length === 0) {
    return (
      <EmptyState
        icon={Shield}
        title="No operative activity yet"
        description="Start, RAMS, photos, materials and End Job events appear here once the gang is on site."
      />
    );
  }

  return (
    <SectionCard
      title="Operative audit"
      icon={Shield}
      action={
        <span className="text-muted-foreground">
          field events are append-only
        </span>
      }
    >
      <div className="flex flex-col gap-4">
        <CardGrid columns={3}>
          {job.people.map(({ name, role, time, visits }) => (
            <Card key={name} size="sm" className="rounded-sm bg-background">
              <CardContent>
                <p className="font-semibold">{name}</p>
                <p className="text-muted-foreground">{role}</p>
                <p className="mt-2">
                  <b className="text-xl">{time}</b> on site · {visits}
                </p>
              </CardContent>
            </Card>
          ))}
        </CardGrid>

        <AppTable columns={COLUMNS} data={job.operativeEvents} />

        <p className="text-muted-foreground">
          Tablet entries cannot be edited or deleted. A planner correction is a
          separate entry that keeps the original. Pay and cost are not shown
          here.
        </p>
      </div>
    </SectionCard>
  );
};

export default JobDetailAuditTab;

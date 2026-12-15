// IMPORTS
import { Check } from "lucide-react";

import AppTable from "@/components/common/AppTable";
import MetricGrid from "@/components/common/MetricGrid";
import PageSection from "@/components/common/PageSection";
import SectionCard from "@/components/common/SectionCard";
import StatusBadge from "@/components/common/StatusBadge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  INSPECTION_COUNTS,
  INSPECTIONS_DUE,
  REPORTS_TO_REVIEW,
} from "@/dummy-data/controller/inspectionsDue";
import type { InspectionDueRow } from "@/types/controller";
import type { AppTableColumn } from "@/types/ui";

// CONSTANTS
const INSPECTIONS_PATH = "/controller/inspections-and-safety";

const COLUMNS: AppTableColumn<InspectionDueRow>[] = [
  {
    key: "scaffold",
    label: "Scaffold",
    render: ({ scaffold }) => <span className="font-semibold">{scaffold}</span>,
  },
  { key: "site", label: "Site" },
  { key: "gang", label: "Gang" },
  { key: "lastInspected", label: "Last inspected" },
  { key: "due", label: "Due" },
  {
    key: "status",
    label: "Status",
    render: ({ status }) => <StatusBadge {...status} />,
  },
  {
    key: "action",
    label: "",
    align: "right",
    render: ({ scaffold, isDoNotUse }) => (
      <Button
        to={
          isDoNotUse
            ? INSPECTIONS_PATH
            : `/controller/scaffolds/${scaffold}/inspection`
        }
        variant={isDoNotUse ? "outline" : "default"}
      >
        {isDoNotUse ? "Manage" : "Record"}
      </Button>
    ),
  },
];

// CMP CMP CMP
const SevenDayInspectionsSection = () => {
  // VARS

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <PageSection
      id="seven-day-inspections"
      title="Scaffolds due for 7-day inspection"
      description="every scaffold is inspected 7 days from its last inspection"
    >
      <SectionCard
        title="Inspection register"
        icon={Check}
        action={
          <Button to={INSPECTIONS_PATH} variant="link">
            Open the inspection register →
          </Button>
        }
      >
        <div className="flex flex-col gap-4">
          {REPORTS_TO_REVIEW > 0 && (
            <Alert variant="warning">
              <AlertTitle>
                {REPORTS_TO_REVIEW} inspection report waiting for you
              </AlertTitle>
              <AlertDescription>
                Scaffolders have sent photos and the dated tag. Review and mark
                Pass or Fail.
              </AlertDescription>
            </Alert>
          )}

          <MetricGrid items={INSPECTION_COUNTS} columns={5} />

          <AppTable columns={COLUMNS} data={INSPECTIONS_DUE} />

          <p className="text-muted-foreground">
            A reminder goes out 3 days before. Showing the 5 most urgent of 7.
            Red: overdue or Do Not Use. Amber: due today or tomorrow.
          </p>
        </div>
      </SectionCard>
    </PageSection>
  );
};

export default SevenDayInspectionsSection;

// IMPORTS
import {
  Camera,
  Check,
  Clock,
  List,
  Lock,
  Package,
  Pencil,
  Shield,
} from "lucide-react";
import { useState } from "react";

import AppTable from "@/components/common/AppTable";
import CardGrid from "@/components/common/CardGrid";
import KeyValueList from "@/components/common/KeyValueList";
import PageFlexCol from "@/components/common/PageFlexCol";
import PageHeader from "@/components/common/PageHeader";
import SectionCard from "@/components/common/SectionCard";
import StatCard from "@/components/common/StatCard";
import StatusBadge from "@/components/common/StatusBadge";
import Timeline from "@/components/common/Timeline";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import type {
  VisitDetailData,
  VisitMaterial,
  VisitSorLine,
} from "@/types/planner";
import type { AppTableColumn, StatCardItem } from "@/types/ui";

import VisitCorrectionDialog from "./VisitCorrectionDialog";

// TYPES
type VisitDetailProps = {
  visit: VisitDetailData;
};

// CONSTANTS
const SOR_COLUMNS: AppTableColumn<VisitSorLine>[] = [
  { key: "code", label: "Code" },
  { key: "item", label: "Item" },
  { key: "planned", label: "Planned", align: "right" },
  { key: "done", label: "Done", align: "right" },
  {
    key: "match",
    label: "Match",
    render: ({ planned, done }) =>
      done >= planned ? (
        <StatusBadge label="OK" tone="success" />
      ) : (
        <StatusBadge label={`Short by ${planned - done}`} tone="warning" />
      ),
  },
];

const MATERIAL_COLUMNS: AppTableColumn<VisitMaterial>[] = [
  { key: "material", label: "Material" },
  { key: "quantity", label: "Qty", align: "right" },
  { key: "source", label: "Source" },
];

// CMP CMP CMP
const VisitDetail = ({ visit }: VisitDetailProps) => {
  // VARS
  const [isCorrectionOpen, setIsCorrectionOpen] = useState(false);
  const [corrections, setCorrections] = useState<string[]>([]);

  const shortLines = visit.sorLines.filter(
    ({ done, planned }) => done < planned,
  );

  const summary: StatCardItem[] = [
    {
      label: "Photos",
      value: visit.photos.length,
      icon: Camera,
      description: "captured on the tablet",
    },
    {
      label: "SOR items",
      value: visit.sorLines.length,
      icon: List,
      description:
        shortLines.length > 0
          ? `${shortLines.length} short of the plan`
          : "all matched to Connect lines",
    },
    {
      label: "Time on site",
      value: visit.timeOnSite,
      icon: Clock,
      description: visit.window.replace(" to ", " – "),
    },
    {
      label: "Outcome",
      value: visit.outcome.label,
      icon: Check,
      description: "recorded by the gang",
    },
  ];

  // FUNCTIONS
  // The original field entry stays on record, the correction is added beside it
  const handleSaveCorrection = (summaryText: string) => {
    setCorrections((current) => [...current, summaryText]);
  };

  // JSX JSX JSX
  return (
    <PageFlexCol backButton>
      {/* DIVIDER Header ------------------------- */}
      <PageHeader
        pageHeading={`Visit ${visit.number} · ${visit.address}`}
        pageDescription={`${visit.crew} · ${visit.window}`}
        pageHeaderRightSection={
          <div className="flex flex-wrap items-center justify-end gap-2">
            <StatusBadge
              label={`Outcome: ${visit.outcome.label}`}
              tone={visit.outcome.tone}
            />
            <Button to={`/planner/jobs/${visit.jobRef}`} variant="outline">
              Job detail
            </Button>
            <Button to="/planner/completion-review" leftIcon={<Check />}>
              Back to review
            </Button>
          </div>
        }
      />

      <div className="flex flex-col gap-4">
        <Alert variant="info">
          <Lock />
          <AlertDescription>
            Field events are <b>append-only</b>. The planner cannot edit or
            delete what the gang recorded; a correction is a separate audited
            entry that keeps the original.
          </AlertDescription>
        </Alert>

        {/* DIVIDER Summary ------------------------- */}
        <CardGrid columns={4}>
          {summary.map((item) => (
            <StatCard key={item.label} {...item} />
          ))}
        </CardGrid>

        <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[3fr_2fr]">
          <div className="flex flex-col gap-4">
            {/* DIVIDER Photos ------------------------- */}
            <SectionCard
              title="Photos"
              icon={Camera}
              action={
                <span className="text-muted-foreground">
                  {visit.photos.length} captured on tablet
                </span>
              }
            >
              <CardGrid columns={3}>
                {visit.photos.map(({ caption, taken }) => (
                  <div key={caption} className="flex flex-col gap-1">
                    {/* NOTE: the real photos come from the API, so a placeholder stands in */}
                    <div className="flex aspect-[4/3] items-center justify-center rounded-lg border bg-muted text-muted-foreground">
                      <Camera className="size-6" />
                    </div>
                    <span className="font-semibold">{caption}</span>
                    <span className="text-muted-foreground">{taken}</span>
                  </div>
                ))}
              </CardGrid>
            </SectionCard>

            {/* DIVIDER SOR items ------------------------- */}
            <SectionCard title="SOR items done" icon={List}>
              {visit.sorLines.length > 0 ? (
                <AppTable columns={SOR_COLUMNS} data={visit.sorLines} />
              ) : (
                <p className="text-muted-foreground">
                  Fixed price job. SOR lines are not used.
                </p>
              )}
            </SectionCard>

            {/* DIVIDER Materials ------------------------- */}
            <SectionCard title="Materials used" icon={Package}>
              <AppTable columns={MATERIAL_COLUMNS} data={visit.materials} />
            </SectionCard>
          </div>

          <div className="flex flex-col gap-4">
            {/* DIVIDER Time ------------------------- */}
            <SectionCard title="Time" icon={Clock}>
              <div className="flex flex-col gap-3">
                <KeyValueList items={visit.time} />
                <p className="text-muted-foreground">
                  Pay is shown on the timesheet pages only.
                </p>
              </div>
            </SectionCard>

            {/* DIVIDER Visit audit ------------------------- */}
            <SectionCard title="Visit audit" icon={Shield}>
              <div className="flex flex-col gap-4">
                <Timeline items={visit.audit} />

                {corrections.map((text) => (
                  <Alert key={text} variant="warning">
                    <Pencil />
                    <AlertDescription>
                      <b>Correction logged.</b> {text} Original kept. Audit
                      entry added.
                    </AlertDescription>
                  </Alert>
                ))}

                <Button
                  variant="outline"
                  leftIcon={<Pencil />}
                  onClick={() => setIsCorrectionOpen(true)}
                >
                  Make audited correction
                </Button>
              </div>
            </SectionCard>
          </div>
        </div>

        <p className="text-muted-foreground">
          Sample data for design review only.
        </p>
      </div>

      <VisitCorrectionDialog
        open={isCorrectionOpen}
        onOpenChange={setIsCorrectionOpen}
        onSave={handleSaveCorrection}
      />
    </PageFlexCol>
  );
};

export default VisitDetail;

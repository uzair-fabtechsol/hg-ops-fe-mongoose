// IMPORTS
import { Check, Clock, Shield } from "lucide-react";
import { useState } from "react";

import PageFlexCol from "@/components/common/PageFlexCol";
import PageHeader from "@/components/common/PageHeader";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { toast } from "@/components/ui/toast";
import {
  SCAF_OP_INSPECTION_SCAFFOLDS,
  SCAF_OP_INSPECTOR,
} from "@/dummy-data/scaf-op/inspection";
import type { ScafOpInspectionScaffold } from "@/types/scafOp";

import InspectReportForm from "./InspectReportForm";
import InspectScaffoldList from "./InspectScaffoldList";

// TYPES
type SentReport = { reportId: string; scaffoldId: string };

// HELPER FUNCTIONS
// Scaffolds that the Controller allocated come first, then the ones that are due soonest
const sortScaffolds = (scaffolds: ScafOpInspectionScaffold[]) =>
  [...scaffolds].sort(
    (first, second) =>
      Number(!!second.allocatedTo) - Number(!!first.allocatedTo) ||
      first.daysUntilDue - second.daysUntilDue,
  );

const findFirstFree = (scaffolds: ScafOpInspectionScaffold[]) =>
  scaffolds.find(({ hasPendingReport }) => !hasPendingReport)?.id ?? null;

// CMP CMP CMP
const Inspect = () => {
  // VARS
  const [sentIds, setSentIds] = useState<string[]>([]);
  const [sentReport, setSentReport] = useState<SentReport | null>(null);

  // A scaffold whose report was just sent waits for the Controller like the others
  const scaffolds = sortScaffolds(
    SCAF_OP_INSPECTION_SCAFFOLDS.map((scaffold) => ({
      ...scaffold,
      hasPendingReport:
        scaffold.hasPendingReport || sentIds.includes(scaffold.id),
    })),
  );

  const [selectedId, setSelectedId] = useState(() => findFirstFree(scaffolds));
  const selected = scaffolds.find(({ id }) => id === selectedId);

  // FUNCTIONS
  // TODO: send the report to the Controller through the API once the backend is available
  const handleSend = (scaffoldId: string) => {
    const reportId = `IR-${503 + sentIds.length}`;

    setSentIds((current) => [...current, scaffoldId]);
    setSentReport({ reportId, scaffoldId });
    toast.add({ type: "success", title: `Report ${reportId} sent` });
  };

  const handleInspectAnother = () => {
    const nextFree = scaffolds.find(
      ({ hasPendingReport }) => !hasPendingReport,
    );

    setSentReport(null);
    setSelectedId(nextFree?.id ?? null);
  };

  const handleSelect = (id: string) => {
    setSentReport(null);
    setSelectedId(id);
  };

  // JSX JSX JSX
  return (
    <PageFlexCol>
      <PageHeader
        pageHeading="7-day scaffold inspection"
        pageDescription="Complete the checklist, photograph the dated tag and send the report. The Scaff-Ops Controller reviews it and marks it Pass or Fail."
        pageHeaderRightSection={
          <Badge variant="secondary">
            <Shield /> Competent inspector: {SCAF_OP_INSPECTOR}
          </Badge>
        }
      />

      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-2">
        <InspectScaffoldList
          scaffolds={scaffolds}
          selectedId={selectedId}
          onSelect={handleSelect}
        />

        <div>
          {sentReport && (
            <Card className="rounded-lg border-success/40">
              <CardContent className="flex flex-col items-center gap-3 py-8 text-center">
                <Check className="size-10 text-success" />
                <h2 className="text-2xl font-semibold">
                  Report {sentReport.reportId} sent
                </h2>
                <p className="text-muted-foreground">
                  {sentReport.scaffoldId} stays on its current status until the
                  Scaff-Ops Controller reviews the report and marks it Pass or
                  Fail.
                </p>
                <Button onClick={handleInspectAnother}>
                  Inspect another scaffold
                </Button>
              </CardContent>
            </Card>
          )}

          {!sentReport && selected?.hasPendingReport && (
            <Alert variant="info">
              <Clock />
              <AlertDescription>
                <b>{selected.id}</b> already has a report waiting for the
                Controller.
              </AlertDescription>
            </Alert>
          )}

          {!sentReport && selected && !selected.hasPendingReport && (
            <InspectReportForm
              key={selected.id}
              scaffoldId={selected.id}
              allocatedTo={selected.allocatedTo}
              onSend={handleSend}
            />
          )}
        </div>
      </div>
    </PageFlexCol>
  );
};

export default Inspect;

// IMPORTS
import { Box, Check, Flag, Truck, TriangleAlert } from "lucide-react";
import { useState } from "react";

import AppTable from "@/components/common/AppTable";
import BackButton from "@/components/common/BackButton";
import PageFlexCol from "@/components/common/PageFlexCol";
import PageHeader from "@/components/common/PageHeader";
import SectionCard from "@/components/common/SectionCard";
import StatusBadge from "@/components/common/StatusBadge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { toast } from "@/components/ui/toast";
import {
  STOCK_CHECK_LINES,
  STOCK_CHECK_VANS,
} from "@/dummy-data/planner/stockCheck";
import type {
  StockCheckLine,
  StockCheckVan,
  VanCheckStatus,
} from "@/types/planner";
import type { AppTableColumn, StatusBadgeItem } from "@/types/ui";

// TYPES
type StockCheckProps = {
  onBack: () => void;
};

// CONSTANTS
// Only van R1 has counted lines in the sample data
const COUNTED_VAN = "R1";

const VAN_STATUS_BADGES: Record<VanCheckStatus, StatusBadgeItem> = {
  counting: { label: "Counting", tone: "warning" },
  "not-started": { label: "Not started", tone: "neutral" },
  reconciled: { label: "Reconciled", tone: "success" },
};

const VAN_COLUMNS: AppTableColumn<StockCheckVan>[] = [
  {
    key: "van",
    label: "Van",
    render: ({ van }) => <b>{van}</b>,
  },
  { key: "lead", label: "Gang lead" },
  {
    key: "status",
    label: "Status",
    render: ({ status }) => <StatusBadge {...VAN_STATUS_BADGES[status]} />,
  },
];

// HELPER FUNCTIONS
// An empty or invalid count is treated as zero
const getDifference = ({ system, counted }: StockCheckLine) =>
  (Number.parseInt(counted, 10) || 0) - system;

// CMP CMP CMP
const StockCheck = ({ onBack }: StockCheckProps) => {
  // VARS
  const [lines, setLines] = useState(STOCK_CHECK_LINES);
  const [note, setNote] = useState("");
  const [hasNoteError, setHasNoteError] = useState(false);
  const [vanStatus, setVanStatus] = useState<VanCheckStatus>("counting");

  const isReconciled = vanStatus === "reconciled";
  const hasDifference = lines.some((line) => getDifference(line) !== 0);

  const vans = STOCK_CHECK_VANS.map((van) =>
    van.van === COUNTED_VAN ? { ...van, status: vanStatus } : van,
  );

  const columns: AppTableColumn<StockCheckLine>[] = [
    { key: "item", label: "Item" },
    { key: "system", label: "System", align: "right" },
    {
      key: "counted",
      label: "Counted",
      align: "right",
      render: ({ item, counted }) => (
        <Input
          aria-label={`Counted ${item}`}
          inputMode="numeric"
          className="ml-auto w-20 text-right"
          value={counted}
          disabled={isReconciled}
          onChange={(event) => {
            setLines((current) =>
              current.map((line) =>
                line.item === item
                  ? { ...line, counted: event.target.value }
                  : line,
              ),
            );
            setHasNoteError(false);
          }}
        />
      ),
    },
    {
      key: "difference",
      label: "Difference",
      align: "right",
      render: (line) => {
        const difference = getDifference(line);

        return difference > 0 ? `+${difference}` : difference;
      },
    },
    {
      key: "result",
      label: "Result",
      render: (line) =>
        getDifference(line) === 0 ? (
          <StatusBadge label="Match" tone="success" />
        ) : (
          <StatusBadge label="Difference" tone="warning" />
        ),
    },
  ];

  // FUNCTIONS
  // TODO: save the count through the API
  const handleSaveAndExit = () => {
    toast.add({ type: "success", title: "Progress saved" });
    onBack();
  };

  // TODO: reconcile the van stock through the API and write the adjustment to the audit log
  const handleReconcile = () => {
    // Every difference needs a note, because the stock is adjusted by an audited entry
    if (hasDifference && !note.trim()) {
      setHasNoteError(true);
      return;
    }

    setVanStatus("reconciled");
    toast.add({
      type: "success",
      title: `Van ${COUNTED_VAN} reconciled${hasDifference ? " with audited adjustment" : ""}`,
    });
  };

  // JSX JSX JSX
  return (
    <PageFlexCol>
      <BackButton onBack={onBack} label="Back to van stock" />

      {/* DIVIDER Header ------------------------- */}
      <PageHeader
        pageHeading="Stock check: October 2026"
        pageDescription="Count each van and reconcile against the system. Due by 1 Nov."
        pageHeaderRightSection={
          <StatusBadge
            label={isReconciled ? "Van R1 reconciled" : "In progress"}
            tone={isReconciled ? "success" : "warning"}
          />
        }
      />

      <div className="flex flex-col gap-4">
        <Alert variant="info">
          <Flag />
          <AlertDescription>
            <b>Owner assumed: Roofing Planner.</b> To be confirmed in the
            workshop.
          </AlertDescription>
        </Alert>

        {/* DIVIDER Counted lines ------------------------- */}
        <SectionCard
          title={`Van ${COUNTED_VAN} · counted lines`}
          icon={Box}
          action={
            <span className="text-muted-foreground">
              {vans.filter(({ status }) => status !== "not-started").length} of{" "}
              {vans.length} vans started
            </span>
          }
        >
          <div className="flex flex-col gap-4">
            <AppTable columns={columns} data={lines} />

            <Field data-invalid={hasNoteError}>
              <FieldLabel htmlFor="stock-note">Note for differences</FieldLabel>
              <Input
                id="stock-note"
                placeholder="e.g. 2 boxes used on LBS-48213, not booked out"
                aria-invalid={hasNoteError}
                value={note}
                disabled={isReconciled}
                onChange={(event) => {
                  setNote(event.target.value);
                  setHasNoteError(false);
                }}
              />
            </Field>

            {hasNoteError && (
              <Alert variant="destructive">
                <TriangleAlert />
                <AlertDescription>
                  Add a note explaining the differences before reconciling.
                </AlertDescription>
              </Alert>
            )}

            <div className="flex flex-wrap justify-end gap-3">
              <Button variant="outline" onClick={handleSaveAndExit}>
                Save and exit
              </Button>
              <Button
                leftIcon={<Check />}
                disabled={isReconciled}
                onClick={handleReconcile}
              >
                Reconcile van {COUNTED_VAN}
              </Button>
            </div>
          </div>
        </SectionCard>

        {/* DIVIDER All vans ------------------------- */}
        <SectionCard title="All vans" icon={Truck}>
          <AppTable columns={VAN_COLUMNS} data={vans} />
        </SectionCard>

        <p className="text-muted-foreground">
          Sample data for design review only.
        </p>
      </div>
    </PageFlexCol>
  );
};

export default StockCheck;

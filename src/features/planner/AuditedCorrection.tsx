// IMPORTS
import { Check, List, Lock, Pencil, TriangleAlert } from "lucide-react";
import { useState } from "react";

import BackButton from "@/components/common/BackButton";
import PageFlexCol from "@/components/common/PageFlexCol";
import PageHeader from "@/components/common/PageHeader";
import SectionCard from "@/components/common/SectionCard";
import StatusBadge from "@/components/common/StatusBadge";
import Timeline from "@/components/common/Timeline";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import { TIMESHEETS } from "@/dummy-data/planner/timesheets";
import type { TimesheetCorrection } from "@/types/planner";
import type { TimelineItem } from "@/types/ui";
import { getSheetDays } from "@/utils/timesheet";

// TYPES
type AuditedCorrectionProps = {
  // Operative that is chosen when the screen opens
  initialOperative?: string;
  onBack: () => void;
};

// CONSTANTS
const OPERATIVE_OPTIONS = TIMESHEETS.map(({ name }) => ({
  value: name,
  label: name,
}));

// HELPER FUNCTIONS
const getEntries = (operative: string) => {
  const sheet = TIMESHEETS.find(({ name }) => name === operative);

  return sheet ? getSheetDays(sheet) : [];
};

// CMP CMP CMP
const AuditedCorrection = ({
  initialOperative,
  onBack,
}: AuditedCorrectionProps) => {
  // VARS
  const [operative, setOperative] = useState(
    initialOperative ?? TIMESHEETS[0].name,
  );
  const [entryIndex, setEntryIndex] = useState("0");
  const [newHours, setNewHours] = useState("");
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const [corrections, setCorrections] = useState<TimesheetCorrection[]>([]);

  const entries = getEntries(operative);
  const entry = entries[Number(entryIndex)];

  const entryOptions = entries.map(
    ({ label, job, siteIn, siteOut, invoiced }, index) => ({
      value: String(index),
      label: `${label} · ${job} (${siteIn} to ${siteOut})${invoiced ? " · invoiced" : ""}`,
    }),
  );

  const trail: TimelineItem[] =
    corrections.length > 0
      ? corrections.map(({ who, job, from, to, reason: why, time }) => ({
          title: `${who} · ${job}: ${from.toFixed(1)} h to ${to.toFixed(1)} h`,
          description: `Planner · ${time} · sheet was approved · Reason: ${why}`,
          tone: "warning",
        }))
      : [
          {
            title: "No corrections yet",
            description: "Original values are kept here when you save one.",
          },
        ];

  // FUNCTIONS
  const handleOperativeChange = (value: string | null) => {
    setOperative(value ?? TIMESHEETS[0].name);
    setEntryIndex("0");
    setError("");
  };

  // TODO: save the correction through the API and keep the original value in the audit trail
  const handleSave = () => {
    const hours = Number(newHours);

    if (entry.invoiced) {
      setError(
        "This job is invoiced, so its hours are locked. Use a credit note instead.",
      );
      return;
    }

    if (!newHours.trim() || Number.isNaN(hours) || hours <= 0 || hours > 24) {
      setError("Enter the corrected hours as a number, for example 8.5.");
      return;
    }

    if (!reason.trim()) {
      setError("A reason is required for every correction.");
      return;
    }

    setCorrections((current) => [
      {
        who: operative,
        job: entry.job.split(" · ")[0],
        from: entry.paid,
        to: hours,
        reason: reason.trim(),
        time: new Date().toLocaleString("en-GB", {
          day: "numeric",
          month: "short",
          hour: "2-digit",
          minute: "2-digit",
        }),
      },
      ...current,
    ]);
    setNewHours("");
    setReason("");
    setError("");
    toast.add({ type: "success", title: "Correction saved and audited" });
  };

  // JSX JSX JSX
  return (
    <PageFlexCol>
      <BackButton onBack={onBack} label="Back to timesheets" />

      {/* DIVIDER Header ------------------------- */}
      <PageHeader
        pageHeading="Correct a timesheet"
        pageDescription="The only way to change hours on a closed job once the sheet is approved. A reason is mandatory and the original value stays in the audit trail."
        pageHeaderRightSection={
          <StatusBadge label="Approved sheets stay locked" tone="success" />
        }
      />

      <div className="flex flex-col gap-4">
        <Alert variant="warning">
          <Lock />
          <AlertDescription>
            <b>Invoiced jobs cannot be corrected here.</b> Their hours are
            locked when Accounts raise the invoice. Use a credit note instead.
          </AlertDescription>
        </Alert>

        <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[3fr_2fr]">
          {/* DIVIDER Correction form ------------------------- */}
          <SectionCard title="Correction" icon={Pencil}>
            <div className="flex flex-col gap-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field>
                  <FieldLabel htmlFor="correction-operative">
                    Operative
                  </FieldLabel>
                  <Select
                    items={OPERATIVE_OPTIONS}
                    value={operative}
                    onValueChange={handleOperativeChange}
                  >
                    <SelectTrigger id="correction-operative" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {OPERATIVE_OPTIONS.map(({ value, label }) => (
                        <SelectItem key={value} value={value}>
                          {label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>

                <Field>
                  <FieldLabel htmlFor="correction-entry">Job entry</FieldLabel>
                  <Select
                    items={entryOptions}
                    value={entryIndex}
                    onValueChange={(value) => {
                      setEntryIndex(value ?? "0");
                      setError("");
                    }}
                  >
                    <SelectTrigger id="correction-entry" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {entryOptions.map(({ value, label }) => (
                        <SelectItem key={value} value={value}>
                          {label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>

                <Field>
                  <FieldLabel htmlFor="correction-current">
                    Current hours
                  </FieldLabel>
                  <Input
                    id="correction-current"
                    disabled
                    value={`${entry.paid.toFixed(1)} h${entry.invoiced ? " (locked)" : ""}`}
                  />
                </Field>

                <Field>
                  <FieldLabel htmlFor="correction-new">
                    Corrected hours
                  </FieldLabel>
                  <Input
                    id="correction-new"
                    inputMode="decimal"
                    placeholder="e.g. 8.5"
                    value={newHours}
                    onChange={(event) => setNewHours(event.target.value)}
                  />
                </Field>

                <Field data-invalid={!!error} className="sm:col-span-2">
                  <FieldLabel htmlFor="correction-reason">
                    Reason (required)
                  </FieldLabel>
                  <Textarea
                    id="correction-reason"
                    placeholder="e.g. Clock-out missed at 3 Hill Rd, confirmed by the gang leader"
                    value={reason}
                    onChange={(event) => setReason(event.target.value)}
                  />
                </Field>
              </div>

              {error && (
                <Alert variant="destructive">
                  <TriangleAlert />
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              <div className="flex flex-wrap justify-end gap-3">
                <Button variant="outline" onClick={onBack}>
                  Cancel
                </Button>
                <Button leftIcon={<Check />} onClick={handleSave}>
                  Save correction
                </Button>
              </div>
            </div>
          </SectionCard>

          {/* DIVIDER Audit trail ------------------------- */}
          <SectionCard title="Audit trail" icon={List}>
            <Timeline items={trail} />
          </SectionCard>
        </div>
      </div>
    </PageFlexCol>
  );
};

export default AuditedCorrection;

// IMPORTS
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import {
  Check,
  Clock,
  Layers,
  List,
  TriangleAlert,
  Wrench,
} from "lucide-react";
import { useState } from "react";

import EmptyState from "@/components/common/EmptyState";
import FormCheckboxField from "@/components/common/FormCheckboxField";
import FormChipsField from "@/components/common/FormChipsField";
import FormInputField from "@/components/common/FormInputField";
import FormSelectField from "@/components/common/FormSelectField";
import FormTextareaField from "@/components/common/FormTextareaField";
import ItemsList from "@/components/common/ItemsList";
import KeyValueList from "@/components/common/KeyValueList";
import PageFlexCol from "@/components/common/PageFlexCol";
import PageHeader from "@/components/common/PageHeader";
import SectionCard from "@/components/common/SectionCard";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { INSPECTION_RECORD_SCHEMA } from "@/constants/inspectionRecord";
import {
  INSPECTION_REGISTER,
  INSPECTORS,
} from "@/dummy-data/controller/inspectionRegister";
import type { InspectionRecordValues } from "@/types/controller";
import { addDays, formatShortDate, toInputDate } from "@/utils/date";
import { getScaffoldRecord } from "@/utils/scaffold";

// TYPES
type InspectionRecordProps = {
  scaffold: string;
};

type InspectionResult = "pass" | "fail";

// CONSTANTS
const REGISTER_PATH =
  "/controller/inspections-and-safety?tab=inspection-register";

const INSPECTOR_OPTIONS = INSPECTORS.map((name) => ({
  value: name,
  label: `${name} (competent)`,
}));

const REASON_OPTIONS = ["Scheduled 7-day", "After weather", "After damage"].map(
  (value) => ({ value, label: value }),
);

const RESULT_OPTIONS: { value: InspectionResult; label: string }[] = [
  { value: "pass", label: "Pass" },
  { value: "fail", label: "Fail" },
];

const INSPECTION_DAYS = 7;

// HELPER FUNCTIONS
// Value for a datetime-local input, for example 2026-10-20T13:40
const toDateTimeValue = (date: Date) =>
  `${toInputDate(date)}T${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;

// CMP CMP CMP
const InspectionRecord = ({ scaffold }: InspectionRecordProps) => {
  // VARS
  const [savedResult, setSavedResult] = useState<InspectionResult | null>(null);
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<InspectionRecordValues>({
    resolver: zodResolver(INSPECTION_RECORD_SCHEMA),
    defaultValues: {
      inspector: INSPECTORS[0],
      dateTime: toDateTimeValue(new Date()),
      reason: REASON_OPTIONS[0].value,
      result: "pass",
      findings: "",
      remedialAction: "",
      remedialOwner: INSPECTORS[0],
      remedialDue: toInputDate(addDays(new Date(), 1)),
      isTagUpdated: false,
    },
  });
  const dateTime = useWatch({ control, name: "dateTime" });
  const result = useWatch({ control, name: "result" });

  const record = getScaffoldRecord(scaffold);
  const registerRow = INSPECTION_REGISTER.find(
    (row) => row.scaffold === scaffold,
  );

  const isSaved = savedResult !== null;
  // The next 7 days run from the actual inspection date, not the planned one
  const nextAfterPass = dateTime
    ? formatShortDate(
        toInputDate(addDays(new Date(dateTime.slice(0, 10)), INSPECTION_DAYS)),
      )
    : "–";

  // FUNCTIONS
  // TODO: save the inspection through the API, and create the remedial action and Do Not Use flag on a fail
  const handleSave = (values: InspectionRecordValues) => {
    setSavedResult(values.result);
    toast.add({ type: "success", title: "Inspection saved" });
  };

  // JSX JSX JSX
  if (!record) {
    return (
      <PageFlexCol backButton>
        <EmptyState
          icon={Layers}
          title={`No scaffold ${scaffold}`}
          description="Check the reference, or pick the scaffold from the inspection register."
          action={
            <Button to={REGISTER_PATH} variant="outline">
              Inspection register
            </Button>
          }
        />
      </PageFlexCol>
    );
  }

  const { job, detail } = record;

  return (
    <PageFlexCol backButton>
      {/* DIVIDER Header ------------------------- */}
      <PageHeader
        pageHeading={`Record inspection · ${scaffold}`}
        pageDescription={`${job.site} · gang ${job.gang} · due ${registerRow?.due ?? "–"} (last inspected ${registerRow?.lastInspected ?? "never"})`}
      />

      <div className="flex flex-col gap-4">
        {savedResult === "pass" && (
          <Alert variant="success">
            <Check />
            <AlertDescription>
              <b>Passed and saved.</b> Next inspection {nextAfterPass}.
              <Button
                to={REGISTER_PATH}
                variant="link"
                className="ml-1 h-auto p-0"
              >
                Back to register
              </Button>
            </AlertDescription>
          </Alert>
        )}

        {savedResult === "fail" && (
          <Alert variant="destructive">
            <TriangleAlert />
            <AlertDescription>
              <b>Failed. Do Not Use set</b> and remedial action created.
              <Button
                to="/controller/inspections-and-safety?tab=remedial-actions"
                variant="link"
                className="ml-1 h-auto p-0"
              >
                View remedial actions
              </Button>
              <Button
                to="/controller/inspections-and-safety?tab=do-not-use"
                variant="link"
                className="ml-1 h-auto p-0"
              >
                Do Not Use
              </Button>
            </AlertDescription>
          </Alert>
        )}

        <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[3fr_2fr]">
          {/* DIVIDER Inspection form ------------------------- */}
          <SectionCard title="Inspection" icon={Check}>
            <form
              onSubmit={handleSubmit(handleSave)}
              noValidate
              className="flex flex-col gap-4"
            >
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <FormSelectField
                  control={control}
                  name="inspector"
                  label="Competent inspector *"
                  options={INSPECTOR_OPTIONS}
                  disabled={isSaved}
                />

                <FormInputField
                  control={control}
                  name="dateTime"
                  label="Date and time"
                  type="datetime-local"
                  disabled={isSaved}
                />

                <FormSelectField
                  control={control}
                  name="reason"
                  label="Reason"
                  options={REASON_OPTIONS}
                  disabled={isSaved}
                />

                <FormChipsField
                  control={control}
                  name="result"
                  label="Result *"
                  options={RESULT_OPTIONS}
                />

                <FormTextareaField
                  control={control}
                  name="findings"
                  label="Findings"
                  placeholder="e.g. Ledger bracing loose at lift 2. Toe board missing on the north return."
                  disabled={isSaved}
                  error={errors.findings?.message}
                  fieldClassName="sm:col-span-2"
                />
              </div>

              {result === "fail" && (
                <div className="flex flex-col gap-4 rounded-lg border p-4">
                  <p className="flex items-center gap-2 font-semibold">
                    <Wrench className="size-4 text-primary-light" />
                    Remedial actions
                  </p>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <FormInputField
                      control={control}
                      name="remedialAction"
                      label="Action"
                      placeholder="e.g. Re-fix ledger bracing, fit toe board"
                      disabled={isSaved}
                    />

                    <FormSelectField
                      control={control}
                      name="remedialOwner"
                      label="Owner"
                      options={INSPECTOR_OPTIONS}
                      disabled={isSaved}
                    />

                    <FormInputField
                      control={control}
                      name="remedialDue"
                      label="Due"
                      type="date"
                      disabled={isSaved}
                    />
                  </div>

                  <Alert variant="destructive">
                    <TriangleAlert />
                    <AlertDescription>
                      A failed inspection sets <b>Do Not Use</b>. It is cleared
                      only after a passed inspection.
                    </AlertDescription>
                  </Alert>
                </div>
              )}

              <FormCheckboxField
                control={control}
                name="isTagUpdated"
                label="Physical tag updated"
                hint={`Confirm the tag on the scaffold shows the new result and next due date (${nextAfterPass}).`}
                disabled={isSaved}
                error={errors.isTagUpdated?.message}
              />

              <div className="flex flex-wrap justify-end gap-3">
                <Button to={REGISTER_PATH} variant="outline">
                  Cancel
                </Button>
                <Button type="submit" leftIcon={<Check />} disabled={isSaved}>
                  Save inspection
                </Button>
              </div>
            </form>
          </SectionCard>

          <div className="flex flex-col gap-4">
            {/* DIVIDER Cycle ------------------------- */}
            <SectionCard title="Cycle" icon={Clock}>
              <div className="flex flex-col gap-3">
                <KeyValueList
                  items={[
                    {
                      label: "Last inspection",
                      value: registerRow?.lastInspected ?? "never",
                    },
                    { label: "Due", value: registerRow?.due ?? "–" },
                    { label: "Next after pass", value: nextAfterPass },
                  ]}
                />
                <p className="text-muted-foreground">
                  The next 7 days run from this actual inspection date, not the
                  planned one.
                </p>
              </div>
            </SectionCard>

            {/* DIVIDER Previous results ------------------------- */}
            <SectionCard title="Previous results" icon={List}>
              {detail.previousInspections.length > 0 ? (
                <ItemsList
                  items={detail.previousInspections.map(
                    ({ date, by, isPass }) => ({
                      title: `${date} · ${isPass ? "Pass" : "Fail"}`,
                      description: by,
                      icon: isPass ? Check : TriangleAlert,
                      tone: isPass ? "success" : "danger",
                    }),
                  )}
                />
              ) : (
                <p className="text-muted-foreground">
                  No inspections recorded yet.
                </p>
              )}
            </SectionCard>
          </div>
        </div>

        <p className="text-muted-foreground">Sample data for design review.</p>
      </div>
    </PageFlexCol>
  );
};

export default InspectionRecord;

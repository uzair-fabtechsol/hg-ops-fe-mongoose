// IMPORTS
import { zodResolver } from "@hookform/resolvers/zod";
import { Check, Shield, TriangleAlert } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";

import FormCheckboxField from "@/components/common/FormCheckboxField";
import FormInputField from "@/components/common/FormInputField";
import ItemsList from "@/components/common/ItemsList";
import KeyValueList from "@/components/common/KeyValueList";
import PageFlexCol from "@/components/common/PageFlexCol";
import PageHeader from "@/components/common/PageHeader";
import SectionCard from "@/components/common/SectionCard";
import StatusBadge from "@/components/common/StatusBadge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import {
  INSPECTION_REVIEW_SCHEMA,
  TAG_NOT_CONFIRMED_MESSAGE,
} from "@/constants/inspectionReview";
import { INSPECTION_REPORTS } from "@/dummy-data/controller/inspectionReports";
import type {
  InspectionReport,
  InspectionReviewValues,
} from "@/types/controller";
import type { ItemsListItem } from "@/types/ui";

import ScaffoldBoardCard from "./ScaffoldBoardCard";

// CONSTANTS
const DEFAULT_VALUES: InspectionReviewValues = {
  tagConfirmed: false,
  note: "",
};

// HELPER FUNCTIONS
const countFailedItems = ({ items }: InspectionReport) =>
  items.filter(({ isOk }) => !isOk).length;

// CMP CMP CMP
const ReportsToReviewTab = () => {
  // VARS
  const [reports, setReports] = useState(INSPECTION_REPORTS);

  const waiting = reports.filter(({ status }) => status === "review");
  const reviewed = reports.filter(({ status }) => status !== "review");

  const [selectedId, setSelectedId] = useState<string | undefined>(
    waiting[0]?.reportId,
  );
  const selected = waiting.find(({ reportId }) => reportId === selectedId);

  const {
    control,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<InspectionReviewValues>({
    resolver: zodResolver(INSPECTION_REVIEW_SCHEMA),
    defaultValues: DEFAULT_VALUES,
  });

  const reviewedItems: ItemsListItem[] = reviewed.map(
    ({ scaffold, reportId, status, reviewedOn }) => ({
      title: `${scaffold} · ${reportId}`,
      description: reviewedOn ? `Reviewed ${reviewedOn}` : "Reviewed today",
      badge:
        status === "pass"
          ? { label: "Pass", tone: "success" }
          : { label: "Fail", tone: "danger" },
    }),
  );

  // FUNCTIONS
  const handleSelect = (reportId: string) => {
    setSelectedId(reportId);
    reset(DEFAULT_VALUES);
  };

  // TODO: send the review to the API once the backend is available.
  // A Pass sets the next inspection in 7 days, a Fail sets the scaffold to Do Not Use.
  const review = (result: "pass" | "fail") => {
    if (!selected) return;

    const next = waiting.find(({ reportId }) => reportId !== selected.reportId);

    setReports((current) =>
      current.map((report) =>
        report.reportId === selected.reportId
          ? { ...report, status: result, reviewedOn: "today" }
          : report,
      ),
    );
    setSelectedId(next?.reportId);
    reset(DEFAULT_VALUES);
    toast.add({
      type: result === "pass" ? "success" : "warning",
      title:
        result === "pass"
          ? `${selected.scaffold} marked Pass. Next inspection in 7 days.`
          : `${selected.scaffold} marked Fail. Do Not Use set.`,
    });
  };

  const handlePass = handleSubmit((values) => {
    if (!values.tagConfirmed) {
      setError("tagConfirmed", { message: TAG_NOT_CONFIRMED_MESSAGE });
      return;
    }

    review("pass");
  });

  const handleFail = handleSubmit(() => review("fail"));

  // JSX JSX JSX
  return (
    <PageFlexCol>
      <PageHeader
        pageHeading="Inspection reports to review"
        pageDescription="Scaffolders submit a 7-day inspection report with photos, including the dated tag. Read it, then mark it Pass or Fail."
      />

      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[2fr_3fr]">
        <div className="flex flex-col gap-4">
          {/* DIVIDER Waiting for review ------------------------- */}
          <SectionCard
            title="Waiting for review"
            icon={Shield}
            action={
              <span className="text-muted-foreground">
                {waiting.length} {waiting.length === 1 ? "report" : "reports"}
              </span>
            }
          >
            {waiting.length === 0 ? (
              <p className="text-muted-foreground">
                Nothing waiting. New reports appear here when a scaffolder
                submits one.
              </p>
            ) : (
              <div className="flex flex-col gap-2">
                {waiting.map((report) => {
                  const failedCount = countFailedItems(report);

                  return (
                    <ScaffoldBoardCard
                      key={report.reportId}
                      title={`${report.scaffold} · ${report.site}`}
                      description={`${report.reportId} · ${report.by} · ${report.time} · ${failedCount ? `${failedCount} item(s) failed` : "all items OK"}`}
                      tone={failedCount ? "danger" : undefined}
                      isSelected={report.reportId === selectedId}
                      onSelect={() => handleSelect(report.reportId)}
                    />
                  );
                })}
              </div>
            )}
          </SectionCard>

          {/* DIVIDER Recently reviewed ------------------------- */}
          <SectionCard title="Recently reviewed" icon={Check}>
            {reviewedItems.length === 0 ? (
              <p className="text-muted-foreground">None yet.</p>
            ) : (
              <ItemsList items={reviewedItems} />
            )}
          </SectionCard>
        </div>

        {/* DIVIDER Report detail ------------------------- */}
        {selected ? (
          <SectionCard
            title={`${selected.scaffold} · ${selected.site}`}
            icon={Shield}
            action={
              <span className="text-muted-foreground">
                {selected.reportId} · by {selected.by} · {selected.time}
              </span>
            }
          >
            <div className="flex flex-col gap-4">
              <KeyValueList
                items={[
                  { label: "Gang", value: selected.gang },
                  { label: "Last inspection", value: selected.lastInspection },
                  { label: "Due", value: selected.due },
                ]}
              />

              <div className="flex flex-col gap-2">
                <h3 className="font-semibold">Checklist</h3>
                {selected.items.map(({ question, isOk }) => (
                  <div key={question} className="flex items-center gap-3">
                    <StatusBadge
                      label={isOk ? "Yes" : "No"}
                      tone={isOk ? "success" : "danger"}
                    />
                    <span>{question}</span>
                  </div>
                ))}
              </div>

              {selected.findings && (
                <Alert variant="warning">
                  <TriangleAlert />
                  <AlertDescription>
                    <b>Findings:</b> {selected.findings}
                  </AlertDescription>
                </Alert>
              )}

              <div className="flex flex-col gap-2">
                <h3 className="font-semibold">
                  Photo of the dated inspection tag
                </h3>
                <img
                  src={selected.tagPhoto}
                  alt="Dated inspection tag"
                  className="w-full max-w-sm rounded-md border"
                />
              </div>

              <div className="flex flex-col gap-2">
                <h3 className="font-semibold">Other photos</h3>
                {selected.photos.length === 0 ? (
                  <p className="text-muted-foreground">None.</p>
                ) : (
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {selected.photos.map((photo) => (
                      <img
                        key={photo}
                        src={photo}
                        alt="Inspection"
                        className="aspect-video w-full rounded-md border object-cover"
                      />
                    ))}
                  </div>
                )}
              </div>

              <form className="flex flex-col gap-4" noValidate>
                <FormCheckboxField
                  control={control}
                  name="tagConfirmed"
                  label="The date on the tag photo is readable and is today's inspection"
                  hint="Required before you can mark a Pass."
                  error={errors.tagConfirmed?.message}
                />

                <FormInputField
                  control={control}
                  name="note"
                  label="Controller note (optional)"
                  placeholder="e.g. Boards replaced, re-inspect Thursday"
                />

                <div className="flex flex-wrap gap-3">
                  <Button
                    type="button"
                    leftIcon={<Check />}
                    onClick={handlePass}
                  >
                    Mark Pass
                  </Button>
                  <Button
                    type="button"
                    variant="destructive"
                    leftIcon={<TriangleAlert />}
                    onClick={handleFail}
                  >
                    Mark Fail (Do Not Use)
                  </Button>
                </div>

                <p className="text-muted-foreground">
                  Pass: next inspection in 7 days. Fail: the scaffold is set to
                  Do Not Use until a new report passes.
                </p>
              </form>
            </div>
          </SectionCard>
        ) : (
          <SectionCard title="No report selected" icon={Shield}>
            <p className="text-muted-foreground">
              Pick a report from the list.
            </p>
          </SectionCard>
        )}
      </div>
    </PageFlexCol>
  );
};

export default ReportsToReviewTab;

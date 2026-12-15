// IMPORTS
import { Check, Clock, Eye, Image, Shield, TriangleAlert } from "lucide-react";
import { useState } from "react";

import AppTable from "@/components/common/AppTable";
import CardGrid from "@/components/common/CardGrid";
import KeyValueList from "@/components/common/KeyValueList";
import PageFlexCol from "@/components/common/PageFlexCol";
import PageHeader from "@/components/common/PageHeader";
import SectionCard from "@/components/common/SectionCard";
import StatCard from "@/components/common/StatCard";
import StatusBadge from "@/components/common/StatusBadge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";
import type { AppTableColumn, StatCardItem } from "@/types/ui";

// TYPES
type PendingRams = {
  job: string;
  note: string;
  gang: string;
  document: string;
  submitted: string;
};

// CONSTANTS
const DEFAULT_NEXT_STEP = "Re-brief gang and return same day";

const NEXT_STEPS = [
  DEFAULT_NEXT_STEP,
  "Request scaffold edge protection first",
  "Re-issue RAMS and re-allocate to another gang",
  "Cancel visit and follow up with client",
].map((step) => ({ value: step, label: step }));

// Reviews already done today before this screen was opened
const REVIEWED_BEFORE = 3;

const INITIAL_PENDING: PendingRams[] = [
  {
    job: "LBS-48230",
    note: "New 24-hour job",
    gang: "R5",
    document: "RAMS · site specific",
    submitted: "20 Oct 08:30",
  },
  {
    job: "PRV-0112",
    note: "Private fixed",
    gang: "R4",
    document: "RAMS · generic",
    submitted: "19 Oct 16:10",
  },
];

// CMP CMP CMP
const CompletionRamsReviewTab = () => {
  // VARS
  const [pending, setPending] = useState(INITIAL_PENDING);
  const [reviewedPendingCount, setReviewedPendingCount] = useState(0);
  const [nextStep, setNextStep] = useState("");
  const [reviewNote, setReviewNote] = useState("");
  const [isReviewed, setIsReviewed] = useState(false);
  // Remembered when the review is saved, because the dropdown can change after
  const [recordedStep, setRecordedStep] = useState("");

  const blockedCount = isReviewed ? 0 : 1;

  const summary: StatCardItem[] = [
    {
      label: "Critical failures",
      value: blockedCount,
      icon: TriangleAlert,
      description: "work blocked",
    },
    {
      label: "RAMS pending",
      value: pending.length,
      icon: Shield,
      description: "awaiting review",
    },
    {
      label: "Reviewed today",
      value: REVIEWED_BEFORE + reviewedPendingCount + (isReviewed ? 1 : 0),
      icon: Check,
      description: "next step recorded",
    },
    {
      label: "Oldest waiting",
      value: "2h",
      icon: Clock,
      description: "R3 critical failure",
    },
  ];

  const columns: AppTableColumn<PendingRams>[] = [
    {
      key: "job",
      label: "Job",
      render: ({ job, note }) => (
        <div className="flex flex-col">
          <span className="font-semibold">{job}</span>
          <span className="text-muted-foreground">{note}</span>
        </div>
      ),
    },
    { key: "gang", label: "Gang" },
    { key: "document", label: "Document" },
    { key: "submitted", label: "Submitted" },
    {
      key: "status",
      label: "Status",
      render: () => <StatusBadge label="Pending" tone="warning" />,
    },
    {
      key: "action",
      label: "",
      render: ({ job }) => (
        <Button variant="outline" onClick={() => handleMarkReviewed(job)}>
          Mark reviewed
        </Button>
      ),
    },
  ];

  // FUNCTIONS
  const handleMarkReviewed = (job: string) => {
    setPending((current) => current.filter((rams) => rams.job !== job));
    setReviewedPendingCount((current) => current + 1);
    toast.add({ type: "success", title: "RAMS marked reviewed" });
  };

  // The job stays blocked until a next step is chosen
  const handleReview = () => {
    if (!nextStep) {
      toast.add({ type: "warning", title: "Choose a next step first" });
      return;
    }

    setRecordedStep(nextStep);
    setIsReviewed(true);
    toast.add({
      type: "success",
      title: "Review recorded",
      description: "Audit entry written.",
    });
  };

  // JSX JSX JSX
  return (
    <PageFlexCol>
      {/* DIVIDER Header ------------------------- */}
      <PageHeader
        pageHeading="RAMS review queue"
        pageDescription="Work stays blocked until reviewed and the next step is decided."
        pageHeaderRightSection={
          <StatusBadge
            label={`${blockedCount} blocked`}
            tone={isReviewed ? "success" : "danger"}
          />
        }
      />

      <div className="flex flex-col gap-4">
        {isReviewed ? (
          <Alert>
            <Check />
            <AlertDescription>
              <b>Reviewed.</b> Next step recorded: {recordedStep}. Work can
              resume once re-allocated.
            </AlertDescription>
          </Alert>
        ) : (
          <Alert variant="destructive">
            <TriangleAlert />
            <AlertDescription>
              <b>R3 work is blocked at 14 Elm Rd.</b> It stays blocked until you
              review it and decide the next step.
            </AlertDescription>
          </Alert>
        )}

        {/* DIVIDER Summary ------------------------- */}
        <CardGrid columns={4}>
          {summary.map((item) => (
            <StatCard key={item.label} {...item} />
          ))}
        </CardGrid>

        {/* DIVIDER Critical failure ------------------------- */}
        <Card
          className={cn(
            "rounded-lg border-t-2",
            isReviewed ? "border-t-success" : "border-t-destructive",
          )}
        >
          <CardHeader>
            <CardTitle className="flex flex-wrap items-center gap-2 font-semibold">
              <TriangleAlert className="size-4 text-destructive" />
              Critical failure · R3 · 14 Elm Rd, Leeds
              <span className="ml-auto">
                <StatusBadge
                  label={isReviewed ? "Reviewed" : "Work blocked"}
                  tone={isReviewed ? "success" : "danger"}
                />
              </span>
            </CardTitle>
          </CardHeader>

          <CardContent className="flex flex-col gap-4">
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <div className="flex flex-col gap-3">
                <KeyValueList
                  items={[
                    { label: "Job", value: "LBS-48102 / visit 3" },
                    { label: "Gang", value: "R3 · D. Shaw / L. Green" },
                    { label: "Raised", value: "20 Oct 07:48 on tablet" },
                    {
                      label: "Failed checks",
                      value: "Edge protection, fragile roof lights",
                    },
                  ]}
                />
                <p className="text-muted-foreground">
                  Leader recorded: “Rooflights uncovered at north slope, no
                  guarding. Stopped work and left site.”
                </p>
              </div>

              {/* TODO: show the photograph taken on the tablet */}
              <div className="flex min-h-40 flex-col items-center justify-center gap-2 rounded-lg border border-dashed text-muted-foreground">
                <Image className="size-5" />
                North slope rooflights
              </div>
            </div>

            <Field>
              <FieldLabel htmlFor="rams-next-step">
                Next step (required to unblock)
              </FieldLabel>
              <Select
                items={NEXT_STEPS}
                value={nextStep}
                disabled={isReviewed}
                onValueChange={(value) => setNextStep(value ?? "")}
              >
                <SelectTrigger id="rams-next-step" className="w-full">
                  <SelectValue placeholder="Decide next step" />
                </SelectTrigger>
                <SelectContent>
                  {NEXT_STEPS.map(({ value, label }) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>

            <Field>
              <FieldLabel htmlFor="rams-review-note">Review note</FieldLabel>
              <Textarea
                id="rams-review-note"
                placeholder="What was reviewed and decided"
                disabled={isReviewed}
                value={reviewNote}
                onChange={(event) => setReviewNote(event.target.value)}
              />
            </Field>

            <div className="flex flex-col gap-2">
              <div className="flex flex-wrap gap-3">
                {/* NOTE: there is no job detail page yet, so this opens the jobs list */}
                <Button to="/planner/jobs" variant="outline">
                  Job detail
                </Button>
                <Button
                  leftIcon={<Check />}
                  disabled={isReviewed}
                  onClick={handleReview}
                >
                  Mark reviewed and unblock
                </Button>
              </div>
              <FieldDescription>
                The job cannot be started again until a next step is chosen. The
                decision is audited.
              </FieldDescription>
            </div>
          </CardContent>
        </Card>

        {/* DIVIDER RAMS pending review ------------------------- */}
        <SectionCard title="RAMS pending review" icon={Shield}>
          {pending.length === 0 ? (
            <div className="flex flex-col items-center gap-1 py-6 text-muted-foreground">
              <Eye className="size-5" />
              <b>Nothing pending</b>
              <span>Every RAMS has been reviewed.</span>
            </div>
          ) : (
            <AppTable columns={columns} data={pending} />
          )}
        </SectionCard>

        <p className="text-muted-foreground">
          Sample data for design review only.
        </p>
      </div>
    </PageFlexCol>
  );
};

export default CompletionRamsReviewTab;

// IMPORTS
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import {
  Check,
  Eye,
  Link as LinkIcon,
  Lock,
  Pencil,
  PencilLine,
  TriangleAlert,
} from "lucide-react";
import { useState } from "react";

import AppDialog from "@/components/common/AppDialog";
import AppTable from "@/components/common/AppTable";
import FormInputField from "@/components/common/FormInputField";
import FormSelectField from "@/components/common/FormSelectField";
import FormTextareaField from "@/components/common/FormTextareaField";
import PageFlexCol from "@/components/common/PageFlexCol";
import PageHeader from "@/components/common/PageHeader";
import SectionCard from "@/components/common/SectionCard";
import StatusBadge from "@/components/common/StatusBadge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { COMPLETION_FIX_SCHEMA } from "@/constants/planner";
import { cn } from "@/lib/utils";
import type { CompletionFixValues } from "@/types/planner";
import type { AppTableColumn } from "@/types/ui";

// TYPES
type ReviewJob = {
  id: string;
  address: string;
  gang: string;
  completed: string;
  // One result per check, in the order of CHECK_NAMES. True means it passed.
  checks: boolean[];
  // What was found for each check
  notes: string[];
  verified: boolean;
};

// CONSTANTS
// Visit that is opened from the review, until the sample data has its own visits
const LAST_VISIT = 2;

const CHECK_NAMES = ["Photos", "SOR", "Materials", "Time", "Outcome"];

const CHECK_OPTIONS = CHECK_NAMES.map((name, index) => ({
  value: String(index),
  label: name,
}));

// NOTE: these are the design's sample jobs that were still waiting for review
const INITIAL_JOBS: ReviewJob[] = [
  {
    id: "LBS-48140",
    address: "3 Hill Rd",
    gang: "R5",
    completed: "20 Oct 14:10",
    checks: [true, true, false, true, true],
    notes: [
      "4 photos",
      "3 of 3 lines match",
      "Quantity missing for ridge tiles",
      "6h 50m",
      "Completed",
    ],
    verified: false,
  },
  {
    id: "PRV-0112",
    address: "Private, 41 Moor Rd",
    gang: "R4",
    completed: "20 Oct 13:30",
    checks: [true, true, true, true, true],
    notes: [
      "5 photos",
      "Fixed price, 2 lines",
      "Recorded",
      "5h 15m",
      "Completed",
    ],
    verified: false,
  },
  {
    id: "LBS-48102",
    address: "9 Cross St",
    gang: "R3",
    completed: "19 Oct 16:20",
    checks: [false, true, true, true, true],
    notes: [
      "No after photos",
      "2 of 2 lines",
      "Recorded",
      "7h 05m",
      "Completed",
    ],
    verified: false,
  },
];

const COLUMNS: AppTableColumn<ReviewJob>[] = [
  {
    key: "id",
    label: "Job",
    render: ({ id, address }) => (
      <div className="flex flex-col">
        <span className="font-semibold">{id}</span>
        <span className="text-muted-foreground">{address}</span>
      </div>
    ),
  },
  { key: "gang", label: "Gang" },
  { key: "completed", label: "Completed" },
  {
    key: "checks",
    label: "Checks",
    render: ({ checks }) =>
      `${checks.filter(Boolean).length} / ${checks.length}`,
  },
  {
    key: "verified",
    label: "Status",
    render: ({ verified }) =>
      verified ? (
        <StatusBadge label="Verified" tone="success" />
      ) : (
        <StatusBadge label="Waiting" tone="warning" />
      ),
  },
];

const DEFAULT_FIX: CompletionFixValues = {
  check: "0",
  value: "",
  reason: "",
};

// CMP CMP CMP
const CompletionReviewTab = () => {
  // VARS
  const [jobs, setJobs] = useState(INITIAL_JOBS);
  const [selectedId, setSelectedId] = useState(INITIAL_JOBS[0].id);
  const [isFixOpen, setIsFixOpen] = useState(false);
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CompletionFixValues>({
    resolver: zodResolver(COMPLETION_FIX_SCHEMA),
    defaultValues: DEFAULT_FIX,
  });

  const waitingCount = jobs.filter(({ verified }) => !verified).length;
  const selected = jobs.find(({ id }) => id === selectedId) ?? jobs[0];
  const allChecksPass = selected?.checks.every(Boolean) ?? false;

  // FUNCTIONS
  const updateJob = (id: string, changes: Partial<ReviewJob>) =>
    setJobs((current) =>
      current.map((job) => (job.id === id ? { ...job, ...changes } : job)),
    );

  const handleVerify = ({ id }: ReviewJob) => {
    updateJob(id, { verified: true });
    toast.add({
      type: "success",
      title: `${id} verified: export-eligible`,
      description: "Audit entry written.",
    });
  };

  const handleOpenFix = () => setIsFixOpen(true);

  // The next time the dialog opens it starts empty
  const handleCloseFix = () => {
    reset(DEFAULT_FIX);
    setIsFixOpen(false);
  };

  // The new value is only collected for now, the fix marks the check as passed
  // TODO: store the corrected value and keep the original entry in the audit trail
  const handleSaveFix = ({ check }: CompletionFixValues) => {
    if (!selected) return;

    updateJob(selected.id, {
      checks: selected.checks.map((passed, index) =>
        index === Number(check) ? true : passed,
      ),
    });
    handleCloseFix();
    toast.add({
      type: "success",
      title: "Audited fix saved",
      description: "Original entry kept.",
    });
  };

  // JSX JSX JSX
  return (
    <PageFlexCol>
      {/* DIVIDER Header ------------------------- */}
      <PageHeader
        pageHeading="Completion review"
        pageDescription="Check photos, SOR, materials, time and outcome. Verify to make a job export-eligible."
        pageHeaderRightSection={
          <StatusBadge label={`${waitingCount} waiting`} tone="warning" />
        }
      />

      <div className="flex flex-col gap-4">
        <Alert>
          <Lock />
          <AlertDescription>
            A verified job becomes <b>export-eligible</b>. A job can be exported
            once only.
          </AlertDescription>
        </Alert>

        <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[3fr_2fr]">
          {/* DIVIDER Review queue ------------------------- */}
          <SectionCard title="Review queue" icon={Check}>
            {jobs.length === 0 ? (
              <div className="flex flex-col items-center gap-1 py-6 text-muted-foreground">
                <Check className="size-5" />
                <b>All caught up</b>
                <span>No completed visits are waiting for review.</span>
              </div>
            ) : (
              <AppTable
                columns={COLUMNS}
                data={jobs}
                onRowClick={({ id }) => setSelectedId(id)}
                isRowSelected={({ id }) => id === selected?.id}
              />
            )}
          </SectionCard>

          {/* DIVIDER Selected job ------------------------- */}
          <SectionCard
            title={
              selected ? `${selected.id} · ${selected.address}` : "Details"
            }
            icon={Eye}
          >
            {!selected ? (
              <div className="flex flex-col items-center gap-1 py-6 text-muted-foreground">
                <Check className="size-5" />
                Nothing to review.
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                {selected.verified && (
                  <Alert>
                    <Check />
                    <AlertDescription>
                      <b>Verified and export-eligible.</b> It can be exported
                      once only.
                    </AlertDescription>
                  </Alert>
                )}

                <div className="flex flex-col gap-3">
                  {CHECK_NAMES.map((name, index) => {
                    const passed = selected.checks[index];

                    return (
                      <div key={name} className="flex items-start gap-3">
                        <span
                          className={cn(
                            "flex size-8 shrink-0 items-center justify-center rounded-md",
                            passed
                              ? "bg-success-soft text-success"
                              : "bg-warning-soft text-warning",
                          )}
                        >
                          {passed ? (
                            <Check className="size-4" />
                          ) : (
                            <TriangleAlert className="size-4" />
                          )}
                        </span>
                        <div className="flex flex-col">
                          <b>{name}</b>
                          <span className="text-muted-foreground">
                            {selected.notes[index]}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {!allChecksPass && !selected.verified && (
                  <Alert variant="warning">
                    <TriangleAlert />
                    <AlertDescription>
                      One or more checks need attention. Make an audited fix
                      before verifying.
                    </AlertDescription>
                  </Alert>
                )}

                <div className="flex flex-wrap gap-3">
                  {/* NOTE: the visit shown is the one that was completed last */}
                  <Button
                    to={`/planner/jobs/${selected.id}/visits/${LAST_VISIT}`}
                    variant="outline"
                  >
                    Open visit
                  </Button>
                  <Button to={`/planner/jobs/${selected.id}`} variant="outline">
                    Job detail
                  </Button>
                  <Button
                    variant="outline"
                    leftIcon={<Pencil />}
                    disabled={selected.verified}
                    onClick={handleOpenFix}
                  >
                    Audited fix
                  </Button>
                  <Button
                    leftIcon={<Check />}
                    disabled={selected.verified || !allChecksPass}
                    onClick={() => handleVerify(selected)}
                  >
                    Verify
                  </Button>
                </div>

                {selected.verified && (
                  <Button
                    to={`/planner/jobs/${selected.id}?tab=connect`}
                    variant="outline"
                    className="w-fit"
                  >
                    <LinkIcon /> Connect update checklist
                  </Button>
                )}
              </div>
            )}
          </SectionCard>
        </div>

        <p className="text-muted-foreground">
          Sample data for design review only.
        </p>
      </div>

      {/* DIVIDER Audited fix dialog ------------------------- */}
      <AppDialog
        open={isFixOpen}
        onClose={handleCloseFix}
        icon={PencilLine}
        size="lg"
        title="Audited fix"
        description="Correct the record before verifying."
        onSubmit={handleSubmit(handleSaveFix)}
        footer={<Button type="submit">Save audited fix</Button>}
      >
        <p className="text-muted-foreground">
          The original field entry is kept and the fix is audited.
        </p>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormSelectField
            control={control}
            name="check"
            label="Check to fix"
            options={CHECK_OPTIONS}
          />

          <FormInputField
            control={control}
            name="value"
            label="New value"
            placeholder="Corrected value"
          />

          <FormTextareaField
            control={control}
            name="reason"
            label="Reason (required)"
            error={errors.reason?.message}
            fieldClassName="sm:col-span-2"
          />
        </div>
      </AppDialog>
    </PageFlexCol>
  );
};

export default CompletionReviewTab;

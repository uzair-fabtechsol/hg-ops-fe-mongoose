// IMPORTS
import { Camera, Check, File, Shield, ShieldAlert } from "lucide-react";

import AppTable from "@/components/common/AppTable";
import KeyValueList from "@/components/common/KeyValueList";
import PageHeader from "@/components/common/PageHeader";
import SectionCard from "@/components/common/SectionCard";
import StatusBadge from "@/components/common/StatusBadge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  RAMS_QUESTIONS,
  RAMS_TEMPLATE_VERSION,
} from "@/dummy-data/admin/ramsTemplates";
import {
  SCAF_OP_FILE_INSPECTIONS,
  SCAF_OP_INSPECTION_STATUS,
} from "@/dummy-data/scaf-op/jobDetails";
import type {
  ScafOpFileInspection,
  ScafOpJob,
  ScafOpJobState,
  ScafOpRunProgress,
  ScafOpSignOff,
} from "@/types/scafOp";
import type { AppTableColumn, StatusBadgeItem } from "@/types/ui";

// TYPES
type JobFileProps = {
  job: ScafOpJob;
  state: ScafOpJobState;
  hasPassedSafety: boolean;
  // The question that stopped the job, empty when none failed
  failedQuestion: string;
  signOff: ScafOpSignOff | null;
  progress: ScafOpRunProgress;
  onBack: () => void;
  onHandover: () => void;
};

// CONSTANTS
const QUESTIONS = RAMS_QUESTIONS.scaffolding;

const RESULT_BADGES: Record<ScafOpFileInspection["result"], StatusBadgeItem> = {
  pass: { label: "Passed", tone: "success" },
  fail: { label: "Failed", tone: "danger" },
  review: { label: "With the Controller", tone: "warning" },
};

const INSPECTION_COLUMNS: AppTableColumn<ScafOpFileInspection>[] = [
  {
    key: "reportId",
    label: "Report",
    render: ({ reportId, isHandover }) => (
      <span>
        {reportId}{" "}
        {isHandover && <StatusBadge label="handover" tone="neutral" />}
      </span>
    ),
  },
  { key: "by", label: "By" },
  { key: "time", label: "When" },
  {
    key: "result",
    label: "Result",
    render: ({ result }) => <StatusBadge {...RESULT_BADGES[result]} />,
  },
  { key: "findings", label: "Findings" },
];

// RAMS, handover sheet, photographs and inspection records of one scaffold job
// CMP CMP CMP
const JobFile = ({
  job,
  state,
  hasPassedSafety,
  failedQuestion,
  signOff,
  progress,
  onBack,
  onHandover,
}: JobFileProps) => {
  // VARS
  const isErect = job.kind === "erect";
  const inspections = SCAF_OP_FILE_INSPECTIONS[job.id] ?? [];
  const inspectionStatus = SCAF_OP_INSPECTION_STATUS[job.id];

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <>
      <PageHeader
        pageHeading={`Job file · ${job.id}`}
        pageDescription={`${job.address} · ${job.client}`}
        pageHeaderRightSection={
          <Button variant="outline" onClick={onBack}>
            Back to the job
          </Button>
        }
      />

      {/* DIVIDER RAMS ------------------------- */}
      <SectionCard
        title="RAMS · safety check"
        icon={Shield}
        action={
          <span className="text-muted-foreground">
            template v{RAMS_TEMPLATE_VERSION}
          </span>
        }
      >
        <div className="flex flex-col gap-3">
          {failedQuestion && (
            <Alert variant="destructive">
              <ShieldAlert />
              <AlertDescription>
                <b>Safety check failed: work stopped.</b> Failed question:{" "}
                <b>{failedQuestion}</b>. The Controller decides the next step.
              </AlertDescription>
            </Alert>
          )}
          {!failedQuestion && hasPassedSafety && (
            <Alert variant="success">
              <Check />
              <AlertDescription>
                <b>Safety check passed.</b> Answered with no critical failures
                on RAMS template v{RAMS_TEMPLATE_VERSION}.
              </AlertDescription>
            </Alert>
          )}
          {!failedQuestion && !hasPassedSafety && (
            <Alert variant="warning">
              <Shield />
              <AlertDescription>
                <b>Safety check not done yet.</b> Done after Start Job and
                before any work.
              </AlertDescription>
            </Alert>
          )}

          <ul className="flex flex-col divide-y">
            {QUESTIONS.map(({ id, text, helpText, isCritical }, index) => (
              <li
                key={id}
                className="flex items-center gap-3 py-2 first:pt-0 last:pb-0"
              >
                <span className="font-bold text-muted-foreground">
                  {index + 1}
                </span>
                <span className="flex min-w-0 flex-1 flex-col">
                  {text}
                  {helpText && (
                    <span className="text-muted-foreground">{helpText}</span>
                  )}
                </span>
                {isCritical && <StatusBadge label="Critical" tone="danger" />}
                {hasPassedSafety && <StatusBadge label="Yes" tone="success" />}
                {failedQuestion === text && (
                  <StatusBadge label="No" tone="danger" />
                )}
              </li>
            ))}
          </ul>
        </div>
      </SectionCard>

      {/* DIVIDER Handover sheet ------------------------- */}
      <SectionCard title="Handover sheet" icon={File}>
        {signOff ? (
          <div className="flex flex-col gap-3">
            <KeyValueList
              items={[
                { label: "Scaffold", value: `${job.id} · ${job.address}` },
                {
                  label: isErect ? "Handed over by" : "Struck by",
                  value: signOff.by,
                },
                { label: "Accepted by", value: signOff.client },
                { label: "Time", value: signOff.time },
                ...(signOff.note
                  ? [{ label: "Note", value: signOff.note }]
                  : []),
              ]}
            />
            <ul className="flex flex-col gap-1">
              {signOff.checks.map((check) => (
                <li key={check} className="flex items-center gap-2">
                  <StatusBadge label="Yes" tone="success" /> {check}
                </li>
              ))}
            </ul>
            {isErect && (
              <p className="text-muted-foreground">
                Dated inspection tag:{" "}
                {signOff.hasTagPhoto ? "photo on file" : "none"}
              </p>
            )}
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {state === "finished" ? (
              <>
                <p className="text-muted-foreground">
                  The job is finished. Sign off the{" "}
                  {isErect ? "handover" : "strike"} to complete the sheet.
                </p>
                <Button className="w-fit" onClick={onHandover}>
                  Handover and sign-off
                </Button>
              </>
            ) : (
              <p className="text-muted-foreground">
                {isErect
                  ? "The handover sheet is completed when the work is finished: checklist, dated tag photo and the client's acceptance."
                  : "A strike has no handover sheet. Sign it off when the scaffold is down."}
              </p>
            )}
          </div>
        )}
      </SectionCard>

      {/* DIVIDER Photographs ------------------------- */}
      <SectionCard title="Photographs" icon={Camera}>
        <KeyValueList
          items={[
            { label: "Before", value: progress.beforePhotos },
            { label: "After", value: progress.afterPhotos },
            { label: "Completion", value: progress.completionPhotos },
          ]}
        />
      </SectionCard>

      {/* DIVIDER Inspection records ------------------------- */}
      <SectionCard
        title="Inspection records"
        icon={Check}
        action={
          <Button to="/scaf-op/inspect" variant="link">
            Open the Inspect tab
          </Button>
        }
      >
        <div className="flex flex-col gap-3">
          {inspectionStatus && (
            <KeyValueList
              items={[
                {
                  label: "Last inspected",
                  value: inspectionStatus.lastInspected,
                },
                { label: "Next due", value: inspectionStatus.nextDue },
                { label: "Status", value: inspectionStatus.result },
              ]}
            />
          )}
          {inspections.length > 0 ? (
            <AppTable columns={INSPECTION_COLUMNS} data={inspections} />
          ) : (
            <p className="text-muted-foreground">
              No inspection records for this scaffold yet.
            </p>
          )}
        </div>
      </SectionCard>
    </>
  );
};

export default JobFile;

// IMPORTS
import {
  Camera,
  Check,
  Clock,
  FileText,
  Pause,
  Play,
  Square,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";

import KeyValueList from "@/components/common/KeyValueList";
import SectionCard from "@/components/common/SectionCard";
import SegmentedToggle from "@/components/common/SegmentedToggle";
import StatusBadge from "@/components/common/StatusBadge";
import Timeline from "@/components/common/Timeline";
import JobPhotosTab from "@/components/shared/JobPhotosTab";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { toast } from "@/components/ui/toast";
import type { PhotoKindOption, VisitClock } from "@/types/shared";
import type {
  ScafOpJob,
  ScafOpJobDetail,
  ScafOpLogEntry,
  ScafOpRunProgress,
  ScafOpWorkTab,
} from "@/types/scafOp";
import { formatClockTime, formatVisitClock } from "@/utils/date";
import { getVisitElapsed } from "@/utils/visitClock";

import JobMaterials from "./JobMaterials";
import JobPauseDialog from "./JobPauseDialog";
import JobWorkQuantityForm from "./JobWorkQuantityForm";

// TYPES
type JobWorkProps = {
  job: ScafOpJob;
  detail: ScafOpJobDetail;
  clock: VisitClock;
  // Why the job is paused, empty while it runs
  pauseReason: string;
  log: ScafOpLogEntry[];
  // How much of each planned item is done
  activity: Record<string, number>;
  tab: ScafOpWorkTab;
  onTabChange: (tab: ScafOpWorkTab) => void;
  onPause: (reason: string) => void;
  onResume: () => void;
  onRecord: (item: string, quantity: number) => void;
  onProgressChange: (change: Partial<ScafOpRunProgress>) => void;
  onFinish: () => void;
  onOpenFile: () => void;
};

// CONSTANTS
// The gang is two people, so labour time is counted for both
const GANG_SIZE = 2;

const TAB_OPTIONS: { value: ScafOpWorkTab; label: string }[] = [
  { value: "work", label: "Work" },
  { value: "photos", label: "Photos" },
  { value: "materials", label: "Materials" },
];

const PHOTO_KINDS: PhotoKindOption[] = [
  { value: "before", label: "Before" },
  { value: "after", label: "After" },
  { value: "completion", label: "Completion" },
];

const PHOTO_FOOTNOTE =
  "Before: before you start work. After: during or after work. Completion: the finished scaffold, tag and handover. Take at least one completion photo before you can finish the job.";

// CMP CMP CMP
const JobWork = ({
  job,
  detail,
  clock,
  pauseReason,
  log,
  activity,
  tab,
  onTabChange,
  onPause,
  onResume,
  onRecord,
  onProgressChange,
  onFinish,
  onOpenFile,
}: JobWorkProps) => {
  // VARS
  const [now, setNow] = useState(() => Date.now());
  const [isPauseOpen, setIsPauseOpen] = useState(false);

  const isPaused = clock.pausedAt !== null;
  const isErect = job.kind === "erect";
  const elapsed = getVisitElapsed(clock, now);

  // The labour clock shows the seconds, so it updates every second
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);

    return () => clearInterval(timer);
  }, []);

  // The tabs report what they hold, so the finish screen can check it
  const handlePhotoCounts = useCallback(
    (counts: Record<string, number>) =>
      onProgressChange({
        beforePhotos: counts.before ?? 0,
        afterPhotos: counts.after ?? 0,
        completionPhotos: counts.completion ?? 0,
      }),
    [onProgressChange],
  );
  const handleMaterialCounts = useCallback(
    (used: number, requested: number) =>
      onProgressChange({
        materialsUsed: used,
        materialsRequested: requested,
      }),
    [onProgressChange],
  );

  // FUNCTIONS
  // A paused job cannot take new photos or materials
  const handleTabChange = (next: ScafOpWorkTab) => {
    if (isPaused && next !== "work") {
      toast.add({ type: "warning", title: "Resume the job first." });
      return;
    }

    onTabChange(next);
  };

  const handleAdd = (item: string, quantity: number) => {
    onRecord(item, quantity);
    toast.add({ type: "success", title: `Recorded: ${item} ${quantity}` });
  };

  // JSX JSX JSX
  return (
    <>
      {isPaused && (
        <Alert variant="warning">
          <Pause />
          <AlertDescription>
            <b>Paused: {pauseReason}.</b> The labour clock is stopped.
          </AlertDescription>
        </Alert>
      )}

      <div className="overflow-x-auto overflow-y-hidden">
        <SegmentedToggle
          options={TAB_OPTIONS}
          value={tab}
          onChange={handleTabChange}
          ariaLabel="Work section"
        />
      </div>

      {/* DIVIDER Work ------------------------- */}
      <div className={tab === "work" ? "flex flex-col gap-4" : "hidden"}>
        <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[3fr_2fr]">
          <SectionCard title="Labour clock · both gang members" icon={Clock}>
            <div className="flex flex-col items-center gap-3 text-center">
              <p
                className={`text-6xl font-bold tabular-nums ${isPaused ? "opacity-50" : ""}`}
              >
                {formatVisitClock(elapsed)}
              </p>
              <p className="text-muted-foreground">
                {GANG_SIZE} operatives ·{" "}
                {((elapsed * GANG_SIZE) / 3600000).toFixed(2)} person-hours so
                far
              </p>
              {isPaused ? (
                <Button leftIcon={<Play />} onClick={onResume}>
                  Resume work
                </Button>
              ) : (
                <Button
                  variant="outline"
                  leftIcon={<Pause />}
                  onClick={() => setIsPauseOpen(true)}
                >
                  Pause job
                </Button>
              )}
            </div>
          </SectionCard>

          <SectionCard title="This job" icon={FileText}>
            <KeyValueList
              items={[
                { label: "Scaffold", value: `${job.id} · ${job.address}` },
                { label: "Task", value: isErect ? "Erect" : "Dismantle" },
                {
                  label: "Started",
                  value: formatClockTime(new Date(clock.startedAt)),
                },
                { label: "Safety", value: "Passed", tone: "success" },
              ]}
            />
          </SectionCard>
        </div>

        <div className="flex flex-wrap gap-3">
          <Button
            variant="outline"
            leftIcon={<Camera />}
            onClick={() => handleTabChange("photos")}
          >
            Photos
          </Button>
          <Button
            variant="outline"
            onClick={() => handleTabChange("materials")}
          >
            Materials
          </Button>
          <Button
            variant="outline"
            leftIcon={<FileText />}
            onClick={onOpenFile}
          >
            Job file
          </Button>
          <Button leftIcon={<Square />} onClick={onFinish}>
            Finish Job
          </Button>
        </div>

        <SectionCard
          title={isErect ? "Erection activity" : "Dismantle activity"}
          icon={Check}
          action={
            <span className="text-muted-foreground">
              record what you have done
            </span>
          }
        >
          <div className="flex flex-col divide-y">
            {detail.items.map(({ name, unit, planned }) => {
              const done = activity[name] ?? 0;

              return (
                <div
                  key={name}
                  className="flex flex-wrap items-center gap-3 py-3 first:pt-0 last:pb-0"
                >
                  <div className="flex min-w-48 flex-1 flex-col gap-1">
                    <b>{name}</b>
                    <span className="text-muted-foreground">
                      {done} of {planned} {unit}
                    </span>
                    <Progress value={Math.min(100, (done / planned) * 100)} />
                  </div>
                  <JobWorkQuantityForm
                    name={name}
                    disabled={isPaused}
                    onAdd={(quantity) => handleAdd(name, quantity)}
                  />
                </div>
              );
            })}
          </div>
        </SectionCard>

        <SectionCard
          title="Job log"
          icon={Clock}
          action={
            <span className="text-muted-foreground">
              recorded automatically
            </span>
          }
        >
          {log.length > 0 ? (
            <Timeline
              items={log.map(({ time, action, detail: text }) => ({
                title: `${time} · ${action}`,
                description: text,
              }))}
            />
          ) : (
            <StatusBadge label="No activity yet" tone="neutral" />
          )}
        </SectionCard>
      </div>

      {/* DIVIDER Tabs that stay mounted, so what was entered is not lost ------------------------- */}
      <div className={tab === "photos" ? "" : "hidden"}>
        <JobPhotosTab
          kinds={PHOTO_KINDS}
          footnote={PHOTO_FOOTNOTE}
          onCountsChange={handlePhotoCounts}
        />
      </div>
      <div className={tab === "materials" ? "" : "hidden"}>
        <JobMaterials onCountsChange={handleMaterialCounts} />
      </div>

      <JobPauseDialog
        open={isPauseOpen}
        onOpenChange={setIsPauseOpen}
        onPause={onPause}
      />
    </>
  );
};

export default JobWork;

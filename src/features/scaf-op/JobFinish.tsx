// IMPORTS
import {
  Camera,
  Check,
  Clock,
  Shield,
  Square,
  TriangleAlert,
  Wrench,
} from "lucide-react";

import KeyValueList from "@/components/common/KeyValueList";
import PageHeader from "@/components/common/PageHeader";
import SectionCard from "@/components/common/SectionCard";
import { Button } from "@/components/ui/button";
import { ICON_TONE_CLASSES } from "@/constants/ui";
import type {
  ScafOpJob,
  ScafOpJobDetail,
  ScafOpRunProgress,
  ScafOpWorkTab,
} from "@/types/scafOp";
import type { LucideIcon } from "lucide-react";

// TYPES
type JobFinishProps = {
  job: ScafOpJob;
  detail: ScafOpJobDetail;
  progress: ScafOpRunProgress;
  activity: Record<string, number>;
  // Time on site and the labour of the gang, for example "01:05:09" and "2.17"
  onSite: string;
  personHours: string;
  startedAt: string;
  // Goes back to the work screen to fix something
  onOpenTab: (tab: ScafOpWorkTab) => void;
  onBackToWork: () => void;
  onFinish: () => void;
};

type FinishCheck = {
  title: string;
  description: string;
  icon: LucideIcon;
  isOk: boolean;
  tab: ScafOpWorkTab;
};

// CMP CMP CMP
const JobFinish = ({
  job,
  detail,
  progress,
  activity,
  onSite,
  personHours,
  startedAt,
  onOpenTab,
  onBackToWork,
  onFinish,
}: JobFinishProps) => {
  // VARS
  const isErect = job.kind === "erect";
  const plannedTotal = detail.items.reduce(
    (sum, { planned }) => sum + planned,
    0,
  );
  const doneTotal = detail.items.reduce(
    (sum, { name, planned }) => sum + Math.min(planned, activity[name] ?? 0),
    0,
  );
  const hasActivity = Object.values(activity).some((quantity) => quantity > 0);
  const hasCompletionPhoto = progress.completionPhotos > 0;

  const checks: FinishCheck[] = [
    {
      title: isErect ? "Erection activity" : "Dismantle activity",
      description: hasActivity
        ? `${doneTotal} of ${plannedTotal} planned items`
        : "Nothing recorded",
      icon: Square,
      isOk: hasActivity,
      tab: "work",
    },
    {
      title: "Completion photo",
      description: hasCompletionPhoto
        ? `${progress.completionPhotos} taken`
        : "At least one is required",
      icon: Camera,
      isOk: hasCompletionPhoto,
      tab: "photos",
    },
    {
      title: "Materials",
      description: `${progress.materialsUsed} used · ${progress.materialsRequested} requested`,
      icon: Wrench,
      isOk: true,
      tab: "materials",
    },
    {
      title: "Safety check",
      description: "Passed",
      icon: Shield,
      isOk: true,
      tab: "work",
    },
  ];

  // The first thing that stops the job from being finished is shown under the button
  let blocker = "";
  if (!hasActivity) blocker = "Record the work you did.";
  else if (!hasCompletionPhoto) blocker = "Take at least one completion photo.";

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <>
      <PageHeader
        pageHeading="Finish Job"
        pageDescription={`${job.id} · ${job.address}`}
      />

      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[3fr_2fr]">
        {/* DIVIDER Before you finish ------------------------- */}
        <SectionCard title="Before you finish" icon={Check}>
          <div className="flex flex-col divide-y">
            {checks.map(({ title, description, icon: Icon, isOk, tab }) => (
              <div
                key={title}
                className="flex items-center gap-3 py-3 first:pt-0 last:pb-0"
              >
                <span
                  className={`flex size-10 shrink-0 items-center justify-center rounded-md [&_svg]:size-4 ${ICON_TONE_CLASSES[isOk ? "success" : "warning"]}`}
                >
                  <Icon />
                </span>
                <div className="flex min-w-0 flex-1 flex-col">
                  <b>{title}</b>
                  <span className="text-muted-foreground">{description}</span>
                </div>
                <Button variant="outline" onClick={() => onOpenTab(tab)}>
                  {isOk ? "View" : "Fix"}
                </Button>
              </div>
            ))}
          </div>
        </SectionCard>

        {/* DIVIDER Labour summary ------------------------- */}
        <SectionCard title="Labour summary" icon={Clock}>
          <div className="flex flex-col gap-3">
            <KeyValueList
              items={[
                { label: "Started", value: startedAt },
                { label: "On site", value: onSite },
                { label: "Operatives", value: 2 },
                { label: "Labour", value: `${personHours} person-hours` },
              ]}
            />
            <p className="text-muted-foreground">
              Finishing stops the labour clock. Next: handover and client
              sign-off, which closes the job.
            </p>
            {blocker && (
              <p className="flex items-center gap-2 font-semibold text-warning">
                <TriangleAlert className="size-4" />
                {blocker}
              </p>
            )}
            <Button
              leftIcon={<Check />}
              disabled={!!blocker}
              onClick={onFinish}
            >
              Finish Job
            </Button>
            <Button variant="outline" onClick={onBackToWork}>
              Back to work
            </Button>
          </div>
        </SectionCard>
      </div>
    </>
  );
};

export default JobFinish;

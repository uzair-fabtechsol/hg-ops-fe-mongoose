// IMPORTS
import StatusBadge from "@/components/common/StatusBadge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PRIORITY_TAGS } from "@/constants/planner";
import { cn } from "@/lib/utils";
import type { UnallocatedJob } from "@/types/planner";
import type { StatusTone } from "@/types/ui";

// TYPES
type UnallocatedJobCardProps = {
  job: UnallocatedJob;
};

// CONSTANTS
const BORDER_CLASSES: Record<StatusTone, string> = {
  neutral: "border-l-muted-foreground",
  success: "border-l-success",
  warning: "border-l-warning",
  danger: "border-l-destructive",
};

// CMP CMP CMP
const UnallocatedJobCard = ({ job }: UnallocatedJobCardProps) => {
  // VARS
  const {
    ref,
    address,
    priority,
    estimatedHours,
    deadlineLabel,
    deadlineTone,
  } = job;
  const tag = PRIORITY_TAGS[priority];

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <div
      className={cn(
        "flex flex-col gap-2 rounded-lg border border-l-4 bg-card p-3",
        BORDER_CLASSES[deadlineTone],
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="font-semibold">{ref}</span>
        <Badge variant={tag.variant}>{tag.label}</Badge>
      </div>

      <p className="text-muted-foreground">
        {address} · est. {estimatedHours} h
      </p>

      <div className="flex items-center justify-between gap-2">
        <StatusBadge label={deadlineLabel} tone={deadlineTone} />
        {/* NOTE: jobs are scheduled on the planning board, which has the schedule dialog */}
        <Button size="sm" to="/planner/planning-board">
          Schedule
        </Button>
      </div>
    </div>
  );
};

export default UnallocatedJobCard;

// IMPORTS
import StatusBadge from "@/components/common/StatusBadge";
import { Badge } from "@/components/ui/badge";
import {
  BOARD_STATE_BADGES,
  BOARD_STATE_CLASSES,
  PRIORITY_TAGS,
} from "@/constants/planner";
import { cn } from "@/lib/utils";
import type { BoardJob } from "@/types/planner";

// TYPES
type ScheduleBoardJobCardProps = {
  job: BoardJob;
  onSelect: (job: BoardJob) => void;
};

// CMP CMP CMP
const ScheduleBoardJobCard = ({ job, onSelect }: ScheduleBoardJobCardProps) => {
  // VARS
  const { time, ref, address, priority, state, deadlineLabel, deadlineTone } =
    job;
  const priorityTag = PRIORITY_TAGS[priority];
  const stateBadge = BOARD_STATE_BADGES[state];
  const { border, background } = BOARD_STATE_CLASSES[state];

  // FUNCTIONS

  // JSX JSX JSX
  // A button, so the card can be opened with the keyboard. Only inline elements go inside.
  return (
    <button
      type="button"
      onClick={() => onSelect(job)}
      className={cn(
        "flex w-full cursor-pointer flex-col gap-1 rounded-md border border-l-4 p-2 text-left text-xs transition-shadow hover:shadow-md focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none",
        border,
        background,
      )}
    >
      <span className="flex items-center justify-between gap-2">
        <span className="font-semibold">{ref}</span>
        <span className="text-muted-foreground">{time}</span>
      </span>

      <span className="block w-full truncate text-muted-foreground">
        {address}
      </span>

      <span className="flex flex-wrap items-center gap-1">
        <Badge variant={priorityTag.variant}>{priorityTag.label}</Badge>
        {stateBadge && (
          <Badge variant={stateBadge.variant}>{stateBadge.label}</Badge>
        )}
        {deadlineLabel && deadlineTone && (
          <StatusBadge label={deadlineLabel} tone={deadlineTone} />
        )}
      </span>
    </button>
  );
};

export default ScheduleBoardJobCard;

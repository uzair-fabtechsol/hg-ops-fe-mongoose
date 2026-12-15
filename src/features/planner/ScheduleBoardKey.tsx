// IMPORTS
import { Badge } from "@/components/ui/badge";
import { BOARD_STATE_CLASSES, PRIORITY_TAGS } from "@/constants/planner";
import { cn } from "@/lib/utils";

// CONSTANTS
const STATE_KEYS = [
  { label: "Scheduled", swatch: BOARD_STATE_CLASSES.scheduled.swatch },
  { label: "Live", swatch: BOARD_STATE_CLASSES.live.swatch },
  { label: "Overdue or blocked", swatch: BOARD_STATE_CLASSES.overdue.swatch },
  { label: "Done", swatch: BOARD_STATE_CLASSES.done.swatch },
  {
    label: "Day over 8 h (warning only)",
    swatch: "border border-warning/30 bg-warning-soft",
  },
];

// CMP CMP CMP
const ScheduleBoardKey = () => {
  // VARS

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-muted-foreground">
      <span className="font-semibold text-foreground">Key</span>

      {STATE_KEYS.map(({ label, swatch }) => (
        <span key={label} className="inline-flex items-center gap-1.5">
          <span className={cn("size-3 rounded-xs", swatch)} />
          {label}
        </span>
      ))}

      <span className="inline-flex flex-wrap items-center gap-1.5">
        {Object.values(PRIORITY_TAGS).map(({ label, variant }) => (
          <Badge key={label} variant={variant}>
            {label}
          </Badge>
        ))}
        priority
      </span>
    </div>
  );
};

export default ScheduleBoardKey;

// IMPORTS
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { CHART_TONE_COLORS } from "@/constants/ui";
import type { ChartSegment } from "@/types/ui";

// TYPES
type StackedBarProps = {
  segments: ChartSegment[];
};

// One horizontal bar split by value, with every value written underneath
// CMP CMP CMP
const StackedBar = ({ segments }: StackedBarProps) => {
  // VARS

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <div className="flex flex-col gap-2">
      <div className="flex h-3 overflow-hidden rounded-full">
        {segments
          .filter(({ value }) => value > 0)
          .map(({ label, value, tone }) => (
            <Tooltip key={label}>
              <TooltipTrigger
                render={
                  <div
                    aria-label={`${label}: ${value}`}
                    className="min-w-1"
                    style={{
                      flexGrow: value,
                      backgroundColor: CHART_TONE_COLORS[tone],
                    }}
                  />
                }
              />
              <TooltipContent>
                {label}: {value}
              </TooltipContent>
            </Tooltip>
          ))}
      </div>

      <div className="flex flex-wrap gap-x-4 gap-y-1 text-muted-foreground">
        {segments.map(({ label, value }) => (
          <span key={label}>
            {label} <b className="text-foreground">{value}</b>
          </span>
        ))}
      </div>
    </div>
  );
};

export default StackedBar;

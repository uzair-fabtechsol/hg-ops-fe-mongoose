// IMPORTS
import { CHART_TONE_COLORS } from "@/constants/ui";
import { cn } from "@/lib/utils";
import type { ColorLegendItem } from "@/types/ui";

// TYPES
type ColorLegendProps = {
  items: ColorLegendItem[];
  orientation?: "horizontal" | "vertical";
};

// Colour key for a chart, with an optional value on each row
// CMP CMP CMP
const ColorLegend = ({
  items,
  orientation = "horizontal",
}: ColorLegendProps) => {
  // VARS

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <ul
      className={cn(
        "flex gap-x-4 gap-y-2 text-muted-foreground",
        orientation === "horizontal" ? "flex-wrap" : "flex-col",
      )}
    >
      {items.map(({ label, tone, value }) => (
        <li key={label} className="flex items-center gap-2">
          <span
            className="size-2.5 shrink-0 rounded-xs"
            style={{ backgroundColor: CHART_TONE_COLORS[tone] }}
          />
          <span className="flex-1">{label}</span>
          {value !== undefined && (
            <span className="font-semibold text-foreground">{value}</span>
          )}
        </li>
      ))}
    </ul>
  );
};

export default ColorLegend;

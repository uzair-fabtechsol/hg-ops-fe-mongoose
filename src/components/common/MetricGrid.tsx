// IMPORTS
import { Card, CardContent } from "@/components/ui/card";
import { STATUS_TEXT_CLASSES } from "@/constants/ui";
import { cn } from "@/lib/utils";
import type { MetricItem } from "@/types/ui";

// TYPES
type MetricGridProps = {
  items: MetricItem[];
  columns?: 3 | 4 | 5;
};

// CONSTANTS
// Full class names, so Tailwind can find them when it scans this file
const COLUMN_CLASSES: Record<
  NonNullable<MetricGridProps["columns"]>,
  string
> = {
  3: "sm:grid-cols-3",
  4: "lg:grid-cols-4",
  5: "sm:grid-cols-3 lg:grid-cols-5",
};

// Grid of small tiles, each with a number and a label
// CMP CMP CMP
const MetricGrid = ({ items, columns = 3 }: MetricGridProps) => {
  // VARS

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <div className={cn("grid grid-cols-2 gap-3", COLUMN_CLASSES[columns])}>
      {items.map(({ label, value, tone = "neutral" }) => (
        <Card key={label} size="sm" className="rounded-lg bg-background">
          <CardContent>
            <p className={cn("text-2xl font-bold", STATUS_TEXT_CLASSES[tone])}>
              {value}
            </p>
            <p className="text-muted-foreground">{label}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

export default MetricGrid;

// IMPORTS
import { Pie, PieChart } from "recharts";

import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { CHART_TONE_COLORS } from "@/constants/ui";
import type { ChartSegment } from "@/types/ui";

// TYPES
type DonutChartProps = {
  segments: ChartSegment[];
  // Text under the total in the middle of the ring, for example "jobs"
  centerLabel: string;
  // Replaces the calculated total, for example with a formatted amount
  centerValue?: string;
};

// Ring split by value, with the total in the middle and a tooltip on each part
// CMP CMP CMP
const DonutChart = ({
  segments,
  centerLabel,
  centerValue,
}: DonutChartProps) => {
  // VARS
  const total = segments.reduce((sum, { value }) => sum + value, 0);
  const config: ChartConfig = Object.fromEntries(
    segments.map(({ label }) => [label, { label }]),
  );
  const data = segments.map(({ label, value, tone }) => ({
    label,
    value,
    fill: CHART_TONE_COLORS[tone],
  }));

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <div className="relative size-44 shrink-0">
      <ChartContainer config={config} className="size-full">
        <PieChart>
          <ChartTooltip
            content={<ChartTooltipContent nameKey="label" hideLabel />}
          />
          <Pie
            data={data}
            dataKey="value"
            nameKey="label"
            innerRadius="68%"
            outerRadius="100%"
            paddingAngle={2}
            stroke="none"
          />
        </PieChart>
      </ChartContainer>

      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-3xl font-bold">{centerValue ?? total}</span>
        <span className="text-muted-foreground">{centerLabel}</span>
      </div>
    </div>
  );
};

export default DonutChart;

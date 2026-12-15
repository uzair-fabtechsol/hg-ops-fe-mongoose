// IMPORTS
import {
  Bar,
  BarChart as RechartsBarChart,
  Cell,
  LabelList,
  XAxis,
} from "recharts";

import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { CHART_TONE_COLORS } from "@/constants/ui";
import type { ChartSegment } from "@/types/ui";

// TYPES
type BarChartProps = {
  segments: ChartSegment[];
  // Added after each value, for example "k"
  valueSuffix?: string;
};

// CONSTANTS
const FADED_OPACITY = 0.45;

// One vertical bar per segment, with the value above and the label underneath
// CMP CMP CMP
const BarChart = ({ segments, valueSuffix = "" }: BarChartProps) => {
  // VARS
  const config: ChartConfig = Object.fromEntries(
    segments.map(({ label }) => [label, { label }]),
  );

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <ChartContainer config={config} className="h-48 w-full">
      <RechartsBarChart data={segments} margin={{ top: 20 }}>
        <XAxis dataKey="label" tickLine={false} axisLine={false} />
        <ChartTooltip
          content={<ChartTooltipContent nameKey="label" hideLabel />}
        />
        <Bar dataKey="value" radius={8}>
          {segments.map(({ label, tone, faded }) => (
            <Cell
              key={label}
              fill={CHART_TONE_COLORS[tone]}
              fillOpacity={faded ? FADED_OPACITY : 1}
            />
          ))}
          <LabelList
            dataKey="value"
            position="top"
            formatter={(value) => `${value}${valueSuffix}`}
          />
        </Bar>
      </RechartsBarChart>
    </ChartContainer>
  );
};

export default BarChart;

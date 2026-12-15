// IMPORTS
import { useState } from "react";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";

import AppTable from "@/components/common/AppTable";
import ColorLegend from "@/components/common/ColorLegend";
import MetricGrid from "@/components/common/MetricGrid";
import PageSection from "@/components/common/PageSection";
import SegmentedToggle from "@/components/common/SegmentedToggle";
import { Card, CardContent } from "@/components/ui/card";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CHART_TONE_COLORS, STATUS_TEXT_CLASSES } from "@/constants/ui";
import { COMPLETION_MONTHS } from "@/dummy-data/director/completionReport";
import { cn } from "@/lib/utils";
import type {
  CompletionDay,
  CompletionPeriod,
  CompletionShow,
  CompletionView,
} from "@/types/director";
import type {
  AppTableColumn,
  ColorLegendItem,
  MetricItem,
  StatusTone,
} from "@/types/ui";

// CONSTANTS
const MONDAY = 1;
const TOTAL_LABEL = "Month total";

const SHOW_OPTIONS: { value: CompletionShow; label: string }[] = [
  { value: "both", label: "Both" },
  { value: "completed", label: "Completed" },
  { value: "uncompleted", label: "Uncompleted" },
];

const VIEW_OPTIONS: { value: CompletionView; label: string }[] = [
  { value: "day", label: "By day" },
  { value: "week", label: "By week" },
];

const CHART_CONFIG: ChartConfig = {
  completed: { label: "Completed", color: CHART_TONE_COLORS.primary },
  uncompleted: { label: "Uncompleted", color: CHART_TONE_COLORS.neutral },
};

const LEGEND_ITEMS: ColorLegendItem[] = [
  { label: "Completed", tone: "primary" },
  {
    label: "Uncompleted (scheduled, overdue or carried over)",
    tone: "neutral",
  },
];

// HELPER FUNCTIONS
const sumBy = (days: CompletionDay[], key: "completed" | "uncompleted") =>
  days.reduce((total, day) => total + day[key], 0);

const getRate = ({ completed, uncompleted }: CompletionPeriod) => {
  const total = completed + uncompleted;
  return total === 0 ? 0 : Math.round((completed / total) * 100);
};

const getRateTone = (rate: number): StatusTone => {
  if (rate >= 85) return "success";
  if (rate >= 70) return "warning";
  return "danger";
};

// Weeks start on Monday, so the first and last week of a month can be short
const getWeeks = (days: CompletionDay[]) => {
  const weeks: CompletionDay[][] = [];

  days.forEach((day) => {
    if (weeks.length === 0 || day.weekday === MONDAY) weeks.push([]);
    weeks[weeks.length - 1].push(day);
  });

  return weeks;
};

const toWeekPeriod = (week: CompletionDay[], shortMonth?: string) => {
  const first = week[0].day;
  const last = week[week.length - 1].day;
  const range = first === last ? `${first}` : `${first}–${last}`;

  return {
    label: shortMonth ? `${range} ${shortMonth}` : range,
    completed: sumBy(week, "completed"),
    uncompleted: sumBy(week, "uncompleted"),
  };
};

const TABLE_COLUMNS: AppTableColumn<CompletionPeriod>[] = [
  {
    key: "label",
    label: "Week",
    render: ({ label }) => (label === TOTAL_LABEL ? <b>{label}</b> : label),
  },
  {
    key: "completed",
    label: "Completed",
    align: "right",
    render: ({ label, completed }) =>
      label === TOTAL_LABEL ? <b>{completed}</b> : completed,
  },
  {
    key: "uncompleted",
    label: "Uncompleted",
    align: "right",
    render: ({ label, uncompleted }) =>
      label === TOTAL_LABEL ? <b>{uncompleted}</b> : uncompleted,
  },
  {
    key: "rate",
    label: "Completion rate",
    align: "right",
    render: (row) => {
      const rate = getRate(row);
      const tone = row.label === TOTAL_LABEL ? "neutral" : getRateTone(rate);

      return (
        <span className={cn("font-semibold", STATUS_TEXT_CLASSES[tone])}>
          {rate}%
        </span>
      );
    },
  },
];

// CMP CMP CMP
const CompletionReportSection = () => {
  // VARS
  const [monthValue, setMonthValue] = useState(COMPLETION_MONTHS[0].value);
  const [show, setShow] = useState<CompletionShow>("both");
  const [view, setView] = useState<CompletionView>("day");

  const month =
    COMPLETION_MONTHS.find(({ value }) => value === monthValue) ??
    COMPLETION_MONTHS[0];
  const weeks = getWeeks(month.days);

  const totals: CompletionPeriod = {
    label: TOTAL_LABEL,
    completed: sumBy(month.days, "completed"),
    uncompleted: sumBy(month.days, "uncompleted"),
  };
  const workingDays = month.days.filter(
    ({ completed }) => completed > 0,
  ).length;
  const averagePerDay =
    workingDays === 0 ? 0 : Math.round(totals.completed / workingDays);

  const metrics: MetricItem[] = [
    { label: "Completed", value: totals.completed },
    { label: "Uncompleted", value: totals.uncompleted },
    { label: "Completion rate", value: `${getRate(totals)}%` },
    { label: "Average per working day", value: averagePerDay },
  ];

  const chartData =
    view === "day"
      ? month.days.map(({ day, completed, uncompleted }) => ({
          label: `${day}`,
          completed,
          uncompleted,
        }))
      : weeks.map((week) => toWeekPeriod(week));

  const tableData = [
    ...weeks.map((week) => toWeekPeriod(week, month.shortMonth)),
    totals,
  ];

  // FUNCTIONS
  const handleMonthChange = (value: string | null) => {
    if (value) setMonthValue(value);
  };

  // JSX JSX JSX
  return (
    <PageSection
      title="Completion report"
      description="completed and uncompleted jobs by month"
    >
      <Card className="rounded-lg">
        <CardContent className="flex flex-col gap-4">
          {/* DIVIDER Filter ------------------------- */}
          <div className="flex flex-wrap gap-4">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="completion-month">Month</Label>
              <Select
                items={COMPLETION_MONTHS}
                value={monthValue}
                onValueChange={handleMonthChange}
              >
                <SelectTrigger id="completion-month" className="w-56">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {COMPLETION_MONTHS.map(({ value, label }) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex flex-col gap-1.5">
              <Label>Show</Label>
              <SegmentedToggle
                options={SHOW_OPTIONS}
                value={show}
                onChange={setShow}
                ariaLabel="Show"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label>View</Label>
              <SegmentedToggle
                options={VIEW_OPTIONS}
                value={view}
                onChange={setView}
                ariaLabel="View"
              />
            </div>
          </div>

          {/* DIVIDER Cards ------------------------- */}
          <MetricGrid items={metrics} columns={4} />

          {/* DIVIDER Chart ------------------------- */}
          <div className="flex flex-col gap-3">
            <ChartContainer
              config={CHART_CONFIG}
              className="aspect-auto h-72 w-full"
            >
              <BarChart data={chartData}>
                <CartesianGrid vertical={false} />
                <XAxis dataKey="label" tickLine={false} axisLine={false} />
                <YAxis
                  width={32}
                  allowDecimals={false}
                  tickLine={false}
                  axisLine={false}
                />
                <ChartTooltip content={<ChartTooltipContent />} />
                {show !== "uncompleted" && (
                  <Bar
                    dataKey="completed"
                    stackId="jobs"
                    fill="var(--color-completed)"
                    radius={2}
                  />
                )}
                {show !== "completed" && (
                  <Bar
                    dataKey="uncompleted"
                    stackId="jobs"
                    fill="var(--color-uncompleted)"
                    radius={2}
                  />
                )}
              </BarChart>
            </ChartContainer>

            <ColorLegend items={LEGEND_ITEMS} />
          </div>

          {/* DIVIDER Table ------------------------- */}
          <AppTable columns={TABLE_COLUMNS} data={tableData} />
        </CardContent>
      </Card>
    </PageSection>
  );
};

export default CompletionReportSection;

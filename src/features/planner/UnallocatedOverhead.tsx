// IMPORTS
import {
  Clock,
  House,
  List,
  PoundSterling,
  Timer,
  Truck,
  TriangleAlert,
} from "lucide-react";
import { useState } from "react";

import BackButton from "@/components/common/BackButton";
import AppTable from "@/components/common/AppTable";
import CardGrid from "@/components/common/CardGrid";
import PageFlexCol from "@/components/common/PageFlexCol";
import PageHeader from "@/components/common/PageHeader";
import SectionCard from "@/components/common/SectionCard";
import SegmentedToggle from "@/components/common/SegmentedToggle";
import StatCard from "@/components/common/StatCard";
import { Progress } from "@/components/ui/progress";
import { ICON_TONE_CLASSES } from "@/constants/ui";
import { TIMESHEETS } from "@/dummy-data/planner/timesheets";
import { cn } from "@/lib/utils";
import type { AppTableColumn, ItemsListTone, StatCardItem } from "@/types/ui";
import { formatExactMoney, formatMoney } from "@/utils/format";

// TYPES
type UnallocatedOverheadProps = {
  onBack: () => void;
};

type OverheadPeriod = "this-week" | "last-4-weeks";

type OperativeOverhead = {
  name: string;
  gang: string;
  travelHours: number;
  otherHours: number;
  cost: number;
};

type OverheadReason = {
  label: string;
  hours: number;
  icon: typeof Truck;
  tone: ItemsListTone;
};

// CONSTANTS
const PERIOD_OPTIONS: { value: OverheadPeriod; label: string }[] = [
  { value: "this-week", label: "This week" },
  { value: "last-4-weeks", label: "Last 4 weeks" },
];

// Cost of all the unallocated time at pay rates, for the whole company
const TOTAL_COST = 586;

const OTHER_OPERATIVES = 7;

const OPERATIVES: OperativeOverhead[] = [
  { name: "J. Patel", gang: "R2", travelHours: 2, otherHours: 1, cost: 58.5 },
  { name: "M. Evans", gang: "R2", travelHours: 2, otherHours: 1, cost: 48 },
  { name: "S. Khan", gang: "R1", travelHours: 3, otherHours: 0.5, cost: 68.25 },
  { name: "T. Brown", gang: "R1", travelHours: 3, otherHours: 0.5, cost: 56 },
  { name: "D. Shaw", gang: "R3", travelHours: 2.5, otherHours: 2, cost: 87.75 },
];

const REASONS: OverheadReason[] = [
  { label: "Travel between sites", hours: 22, icon: Truck, tone: "info" },
  { label: "Yard and loading", hours: 7, icon: House, tone: "warning" },
  {
    label: "No access / waiting",
    hours: 5.5,
    icon: TriangleAlert,
    tone: "danger",
  },
];

const COLUMNS: AppTableColumn<OperativeOverhead>[] = [
  { key: "name", label: "Operative" },
  { key: "gang", label: "Gang" },
  {
    key: "travelHours",
    label: "Travel h",
    align: "right",
    render: ({ travelHours }) => travelHours.toFixed(1),
  },
  {
    key: "otherHours",
    label: "Other h",
    align: "right",
    render: ({ otherHours }) => otherHours.toFixed(1),
  },
  {
    key: "cost",
    label: "Cost",
    align: "right",
    render: ({ cost }) => formatExactMoney(cost),
  },
];

// The reasons add up to all the unallocated time
const TOTAL_HOURS = REASONS.reduce((total, { hours }) => total + hours, 0);
const TRAVEL_HOURS = REASONS[0].hours;

// HELPER FUNCTIONS
const getPercent = (hours: number) => Math.round((hours / TOTAL_HOURS) * 100);

// CMP CMP CMP
const UnallocatedOverhead = ({ onBack }: UnallocatedOverheadProps) => {
  // VARS
  const [period, setPeriod] = useState<OverheadPeriod>("this-week");

  // The share is taken from the same sheets as the Timesheets screen
  const paidHours = TIMESHEETS.reduce(
    (total, sheet) => total + sheet.paidHours,
    0,
  );

  const summary: StatCardItem[] = [
    {
      label: "Unallocated hours",
      value: TOTAL_HOURS.toFixed(1),
      icon: Clock,
      description: `of ${paidHours.toFixed(1)} paid (${((TOTAL_HOURS / paidHours) * 100).toFixed(1)}%)`,
    },
    {
      label: "Travel",
      value: TRAVEL_HOURS.toFixed(1),
      icon: Truck,
      description: "between sites and yard",
    },
    {
      label: "Other paid time",
      value: (TOTAL_HOURS - TRAVEL_HOURS).toFixed(1),
      icon: Timer,
      description: "yard, training, waiting",
    },
    {
      label: "Cost at pay rates",
      value: formatMoney(TOTAL_COST),
      icon: PoundSterling,
      description: "not in any job cost",
    },
  ];

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <PageFlexCol>
      <BackButton onBack={onBack} />

      {/* DIVIDER Header ------------------------- */}
      <PageHeader
        pageHeading="Unallocated labour overhead"
        pageDescription="Travel and other paid time that is not allocated to a job · week 12–18 Oct 2026"
        pageHeaderRightSection={
          // TODO: show the last 4 weeks once there is data for them, for now both show this week
          <SegmentedToggle
            options={PERIOD_OPTIONS}
            value={period}
            onChange={setPeriod}
            ariaLabel="Period"
          />
        }
      />

      <div className="flex flex-col gap-4">
        {/* DIVIDER Summary ------------------------- */}
        <CardGrid columns={4}>
          {summary.map((item) => (
            <StatCard key={item.label} {...item} />
          ))}
        </CardGrid>

        <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[3fr_2fr]">
          {/* DIVIDER By operative ------------------------- */}
          <SectionCard title="By operative" icon={Clock}>
            <div className="flex flex-col gap-3">
              <AppTable columns={COLUMNS} data={OPERATIVES} />
              <p className="text-center text-muted-foreground">
                + {OTHER_OPERATIVES} more operatives
              </p>
            </div>
          </SectionCard>

          {/* DIVIDER Reasons ------------------------- */}
          <SectionCard title="Reasons" icon={List}>
            <div className="flex flex-col gap-4">
              {REASONS.map(({ label, hours, icon: Icon, tone }) => (
                <div key={label} className="flex items-start gap-3">
                  <span
                    className={cn("rounded-md p-2.5", ICON_TONE_CLASSES[tone])}
                  >
                    <Icon className="size-4" />
                  </span>
                  <div className="flex flex-1 flex-col gap-1.5">
                    <b>{label}</b>
                    <span className="text-muted-foreground">
                      {hours.toFixed(1)} h · {getPercent(hours)}%
                    </span>
                    <Progress value={getPercent(hours)} />
                  </div>
                </div>
              ))}

              <p className="text-muted-foreground">
                Overhead is reported separately and is not spread into job
                costs.
              </p>
            </div>
          </SectionCard>
        </div>

        <p className="text-muted-foreground">
          Sample data for design review only.
        </p>
      </div>
    </PageFlexCol>
  );
};

export default UnallocatedOverhead;

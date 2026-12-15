// IMPORTS
import {
  Clock,
  Layers,
  Lock,
  PoundSterling,
  Receipt,
  TrendingUp,
  Users,
  Wrench,
} from "lucide-react";

import BackButton from "@/components/common/BackButton";
import AppTable from "@/components/common/AppTable";
import CardGrid from "@/components/common/CardGrid";
import ColorLegend from "@/components/common/ColorLegend";
import DonutChart from "@/components/common/DonutChart";
import KeyValueList from "@/components/common/KeyValueList";
import PageFlexCol from "@/components/common/PageFlexCol";
import PageHeader from "@/components/common/PageHeader";
import SectionCard from "@/components/common/SectionCard";
import StatCard from "@/components/common/StatCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { JOB_COST_DETAIL } from "@/dummy-data/director/jobCostDetail";
import type { JobCostLabourRow, JobCostMaterialRow } from "@/types/director";
import type {
  AppTableColumn,
  ChartSegment,
  ColorLegendItem,
  MetricItem,
  StatCardItem,
} from "@/types/ui";
import { formatExactMoney, formatMoney } from "@/utils/format";

// TYPES
type JobCostDetailProps = {
  onBack: () => void;
};

// HELPER FUNCTIONS
const getLabourCost = ({ hours, rate }: JobCostLabourRow) => hours * rate;

// CONSTANTS
const LABOUR_COLUMNS: AppTableColumn<JobCostLabourRow>[] = [
  { key: "operative", label: "Operative" },
  { key: "role", label: "Role" },
  { key: "hours", label: "Hours", align: "right" },
  {
    key: "rate",
    label: "Rate",
    align: "right",
    render: ({ rate }) => formatExactMoney(rate),
  },
  {
    key: "cost",
    label: "Cost",
    align: "right",
    render: (row) => formatExactMoney(getLabourCost(row)),
  },
];

const MATERIAL_COLUMNS: AppTableColumn<JobCostMaterialRow>[] = [
  { key: "item", label: "Item" },
  { key: "source", label: "Source" },
  {
    key: "cost",
    label: "Cost",
    align: "right",
    render: ({ cost }) => formatExactMoney(cost),
  },
];

// CMP CMP CMP
const JobCostDetail = ({ onBack }: JobCostDetailProps) => {
  // VARS
  const {
    job,
    address,
    summary,
    clientValue,
    visits,
    hoursOnSite,
    labour,
    materials,
  } = JOB_COST_DETAIL;

  const labourTotal = labour.reduce(
    (total, row) => total + getLabourCost(row),
    0,
  );
  const materialsTotal = materials.reduce((total, { cost }) => total + cost, 0);
  const totalCost = labourTotal + materialsTotal;
  const profit = clientValue - totalCost;
  const margin = ((profit / clientValue) * 100).toFixed(1);
  const labourShare = Math.round((labourTotal / totalCost) * 100);

  const summaryCards: StatCardItem[] = [
    {
      label: "Client value",
      value: formatMoney(clientValue),
      icon: PoundSterling,
      description: "verified by planner",
    },
    {
      label: "Total cost",
      value: formatMoney(totalCost),
      icon: Receipt,
      description: "labour + materials",
    },
    {
      label: "Profit",
      value: formatMoney(profit),
      icon: TrendingUp,
      description: `margin ${margin}%`,
    },
    {
      label: "Visits",
      value: visits,
      icon: Clock,
      description: `${hoursOnSite} h on site`,
    },
  ];

  const costSegments: ChartSegment[] = [
    { label: "Labour", value: labourTotal, tone: "primary" },
    { label: "Materials", value: materialsTotal, tone: "neutral" },
  ];

  const costLegend: ColorLegendItem[] = [
    { label: `Labour · ${labourShare}%`, tone: "primary" },
    { label: `Materials · ${100 - labourShare}%`, tone: "neutral" },
  ];

  const costSummary: MetricItem[] = [
    { label: "Client value", value: formatExactMoney(clientValue) },
    { label: "Total cost", value: `−${formatExactMoney(totalCost)}` },
    {
      label: "Profit",
      value: `${formatExactMoney(profit)} · ${margin}%`,
      tone: "success",
    },
  ];

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <PageFlexCol>
      <div className="flex flex-col gap-4">
        <BackButton onBack={onBack} label="Back to job cost & profitability" />

        <PageHeader
          pageHeading={`${job} · ${address}`}
          pageDescription={summary}
          pageHeaderRightSection={
            <div className="flex items-center gap-3">
              <Badge variant="danger">
                <Lock /> Restricted
              </Badge>
              <Button
                to={`/director/job-history/${job}?jobType=roofing`}
                variant="outline"
              >
                Full history
              </Button>
            </div>
          }
        />
      </div>

      <CardGrid columns={4}>
        {summaryCards.map((item) => (
          <StatCard key={item.label} {...item} />
        ))}
      </CardGrid>

      <div className="grid items-start gap-4 lg:grid-cols-[2fr_1fr]">
        <div className="flex min-w-0 flex-col gap-4">
          <SectionCard
            title="Labour"
            icon={Users}
            action={
              <span className="text-muted-foreground">
                individual dated hourly rates × actual site time
              </span>
            }
          >
            <div className="flex flex-col gap-3">
              <AppTable columns={LABOUR_COLUMNS} data={labour} />
              <p className="px-3 text-right font-bold">
                Labour total {formatExactMoney(labourTotal)}
              </p>
              <p className="text-muted-foreground">
                One unpaid 30 min lunch is deducted per day. Travel and other
                paid time sits in unallocated labour overhead.
              </p>
            </div>
          </SectionCard>

          <SectionCard title="Materials" icon={Wrench}>
            <div className="flex flex-col gap-3">
              <AppTable columns={MATERIAL_COLUMNS} data={materials} />
              <p className="px-3 text-right font-bold">
                Materials total {formatExactMoney(materialsTotal)}
              </p>
            </div>
          </SectionCard>
        </div>

        <SectionCard title="Cost mix" icon={Layers}>
          <div className="flex flex-col gap-6">
            <div className="flex flex-wrap items-center justify-center gap-6">
              <DonutChart
                segments={costSegments}
                centerLabel="total"
                centerValue={formatMoney(totalCost)}
              />
              <ColorLegend items={costLegend} orientation="vertical" />
            </div>
            <KeyValueList items={costSummary} />
          </div>
        </SectionCard>
      </div>

      <p className="text-muted-foreground">
        Pay, labour cost and margin never appear to operatives.
      </p>
    </PageFlexCol>
  );
};

export default JobCostDetail;

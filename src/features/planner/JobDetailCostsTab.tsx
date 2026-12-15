// IMPORTS
import { Percent, PoundSterling, TrendingUp } from "lucide-react";

import CardGrid from "@/components/common/CardGrid";
import KeyValueList from "@/components/common/KeyValueList";
import SectionCard from "@/components/common/SectionCard";
import StatCard from "@/components/common/StatCard";
import { Badge } from "@/components/ui/badge";
import type { JobDetailData } from "@/types/planner";
import type { StatCardItem } from "@/types/ui";
import { formatMoney } from "@/utils/format";

// TYPES
type JobDetailCostsTabProps = {
  job: JobDetailData;
};

// CMP CMP CMP
const JobDetailCostsTab = ({ job }: JobDetailCostsTabProps) => {
  // VARS
  const { value, cost, rows } = job.cost;
  const margin = value && cost ? Math.round(((value - cost) / value) * 100) : 0;

  const summary: StatCardItem[] = [
    {
      label: job.kind === "private" ? "Fixed price" : "Job value",
      value: formatMoney(value),
      icon: PoundSterling,
      description: "amount for this job",
    },
    {
      label: "Cost to date",
      value: formatMoney(cost),
      icon: TrendingUp,
      description: "spent on this job so far",
    },
    {
      label: "Margin",
      value: cost ? `${margin}%` : "–",
      icon: Percent,
      description: "value left after cost",
    },
  ];

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <div className="flex flex-col gap-4">
      {/* TODO: show a "no permission" state when the signed-in user does not have the job costs permission */}
      <CardGrid columns={3}>
        {summary.map((item) => (
          <StatCard key={item.label} {...item} />
        ))}
      </CardGrid>

      <SectionCard
        title="Cost breakdown"
        icon={PoundSterling}
        action={<Badge variant="outline">Restricted</Badge>}
      >
        <KeyValueList items={rows} />
      </SectionCard>
    </div>
  );
};

export default JobDetailCostsTab;

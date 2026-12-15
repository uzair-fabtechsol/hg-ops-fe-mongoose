// IMPORTS
import { TrendingUp } from "lucide-react";

import MetricGrid from "@/components/common/MetricGrid";
import SectionCard from "@/components/common/SectionCard";
import { GROUP_PERFORMANCE } from "@/dummy-data/director/groupPerformanceAndFinancialReporting";

// CMP CMP CMP
const OverallGroupPerformance = () => {
  // VARS

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <SectionCard title="Overall group performance" icon={TrendingUp}>
      <div className="flex flex-col gap-3">
        <MetricGrid items={GROUP_PERFORMANCE} />
        <p className="text-muted-foreground">
          Both companies together, from today's job and scaffold records.
        </p>
      </div>
    </SectionCard>
  );
};

export default OverallGroupPerformance;

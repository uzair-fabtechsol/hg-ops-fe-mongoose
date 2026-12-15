// IMPORTS
import { Shield } from "lucide-react";

import ColorLegend from "@/components/common/ColorLegend";
import DonutChart from "@/components/common/DonutChart";
import SectionCard from "@/components/common/SectionCard";
import { JOB_HEALTH } from "@/dummy-data/director/operationsToday";

// CMP CMP CMP
const JobHealthToday = () => {
  // VARS

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <SectionCard title="Job health today" icon={Shield}>
      <div className="flex flex-wrap items-center justify-center gap-6">
        <DonutChart segments={JOB_HEALTH} centerLabel="jobs" />
        <div className="min-w-44 flex-1">
          <ColorLegend items={JOB_HEALTH} orientation="vertical" />
        </div>
      </div>
    </SectionCard>
  );
};

export default JobHealthToday;

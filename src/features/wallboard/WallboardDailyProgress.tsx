// IMPORTS
import { ChartNoAxesColumn } from "lucide-react";

import SectionCard from "@/components/common/SectionCard";
import StackedBar from "@/components/common/StackedBar";
import { WALLBOARD_PROGRESS } from "@/dummy-data/wallboard/wallboard";

// CMP CMP CMP
const WallboardDailyProgress = () => {
  // VARS
  const { completePercent, roofing, scaffolding } = WALLBOARD_PROGRESS;

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <SectionCard
      title="Daily progress"
      icon={ChartNoAxesColumn}
      action={<span className="text-muted-foreground">today</span>}
    >
      <div className="flex flex-col gap-4">
        <div className="flex items-center gap-4">
          <b className="text-5xl font-extrabold text-success">
            {completePercent}%
          </b>
          <span className="text-muted-foreground">
            of today&apos;s roofing jobs are complete
          </span>
        </div>

        <div className="flex flex-col gap-2">
          <p className="font-semibold">Roofing jobs</p>
          <StackedBar
            segments={[
              { label: "Done", value: roofing.done, tone: "success" },
              { label: "Live", value: roofing.live, tone: "primary" },
              { label: "Scheduled", value: roofing.scheduled, tone: "neutral" },
              {
                label: "Blocked or late",
                value: roofing.blocked,
                tone: "danger",
              },
            ]}
          />
        </div>

        <div className="flex flex-col gap-2">
          <p className="font-semibold">Scaffold tasks</p>
          <StackedBar
            segments={[
              { label: "Done", value: scaffolding.done, tone: "success" },
              { label: "Live", value: scaffolding.live, tone: "primary" },
              {
                label: "Allocated",
                value: scaffolding.allocated,
                tone: "neutral",
              },
            ]}
          />
        </div>
      </div>
    </SectionCard>
  );
};

export default WallboardDailyProgress;

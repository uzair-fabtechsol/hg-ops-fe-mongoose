// IMPORTS
import { HardHat } from "lucide-react";

import SectionCard from "@/components/common/SectionCard";
import StatusBadge from "@/components/common/StatusBadge";
import { Progress } from "@/components/ui/progress";
import { LEFT_BORDER_TONE_CLASSES } from "@/constants/ui";
import { WALLBOARD_GANGS } from "@/dummy-data/wallboard/wallboard";
import { cn } from "@/lib/utils";

// CMP CMP CMP
const WallboardRoofingTeams = () => {
  // VARS

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <SectionCard
      title="Roofing teams"
      icon={HardHat}
      action={
        <span className="text-muted-foreground">
          {WALLBOARD_GANGS.length} gangs
        </span>
      }
    >
      <div className="flex flex-col gap-3">
        {WALLBOARD_GANGS.map(
          ({ id, crew, headline, status, jobsDone, jobsTotal }) => (
            <div
              key={id}
              className={cn(
                "grid grid-cols-[3rem_1fr_auto] items-center gap-3 rounded-lg border border-l-4 bg-background px-3 py-2",
                LEFT_BORDER_TONE_CLASSES[status.tone],
              )}
            >
              <b className="text-2xl font-extrabold">{id}</b>

              <div className="flex flex-col gap-1">
                <p className="font-semibold">{headline}</p>
                <p className="text-xs text-muted-foreground">{crew}</p>
                <Progress
                  value={jobsTotal ? (jobsDone / jobsTotal) * 100 : 0}
                />
              </div>

              <StatusBadge {...status} />
            </div>
          ),
        )}
      </div>
    </SectionCard>
  );
};

export default WallboardRoofingTeams;

// IMPORTS
import { Construction } from "lucide-react";

import MetricGrid from "@/components/common/MetricGrid";
import SectionCard from "@/components/common/SectionCard";
import { LEFT_BORDER_TONE_CLASSES, STATUS_TEXT_CLASSES } from "@/constants/ui";
import {
  WALLBOARD_SCAFFOLD_GANGS,
  WALLBOARD_SCAFFOLD_METRICS,
} from "@/dummy-data/wallboard/wallboard";
import { cn } from "@/lib/utils";

// CMP CMP CMP
const WallboardScaffoldingTeams = () => {
  // VARS

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <SectionCard title="Scaffolding teams" icon={Construction}>
      <div className="flex flex-col gap-4">
        <div className="grid grid-cols-2 gap-3">
          {WALLBOARD_SCAFFOLD_GANGS.map(
            ({ id, task, headline, openTasks, tone }) => (
              <div
                key={id}
                className={cn(
                  "rounded-lg border border-l-4 bg-background px-3 py-2",
                  LEFT_BORDER_TONE_CLASSES[tone],
                )}
              >
                <b className="text-2xl font-extrabold">{id}</b>
                <p className={cn("font-bold", STATUS_TEXT_CLASSES[tone])}>
                  {task}
                </p>
                <p className="text-xs text-muted-foreground">{headline}</p>
                <p className="text-xs text-muted-foreground">
                  {openTasks} {openTasks === 1 ? "task" : "tasks"} open
                </p>
              </div>
            ),
          )}
        </div>

        <MetricGrid items={WALLBOARD_SCAFFOLD_METRICS} columns={3} />
      </div>
    </SectionCard>
  );
};

export default WallboardScaffoldingTeams;

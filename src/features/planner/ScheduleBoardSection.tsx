// IMPORTS
import { useState } from "react";

import type { BoardJob, PlanningGroupBy, PlanningRange } from "@/types/planner";
import { getWeekDays } from "@/utils/date";

import ScheduleBoardGrid from "./ScheduleBoardGrid";
import ScheduleBoardJobDialog from "./ScheduleBoardJobDialog";
import ScheduleBoardKey from "./ScheduleBoardKey";
import ScheduleBoardNote from "./ScheduleBoardNote";

// TYPES
type ScheduleBoardSectionProps = {
  date: Date;
  range: PlanningRange;
  groupBy: PlanningGroupBy;
};

// CMP CMP CMP
const ScheduleBoardSection = ({
  date,
  range,
  groupBy,
}: ScheduleBoardSectionProps) => {
  // VARS
  const [selectedJob, setSelectedJob] = useState<BoardJob | null>(null);
  const selectedDay = selectedJob ? getWeekDays(date)[selectedJob.day] : null;

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <div className="flex flex-col gap-3">
      <ScheduleBoardGrid
        date={date}
        range={range}
        groupBy={groupBy}
        onJobSelect={setSelectedJob}
      />
      <ScheduleBoardKey />
      <ScheduleBoardNote />

      <ScheduleBoardJobDialog
        job={selectedJob}
        day={selectedDay}
        onClose={() => setSelectedJob(null)}
      />
    </div>
  );
};

export default ScheduleBoardSection;

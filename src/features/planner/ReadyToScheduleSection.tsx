// IMPORTS
import { List } from "lucide-react";
import { useState } from "react";

import SectionCard from "@/components/common/SectionCard";
import SegmentedToggle from "@/components/common/SegmentedToggle";
import { PRIORITY_FILTERS } from "@/constants/planner";
import { UNALLOCATED_JOBS } from "@/dummy-data/planner/unallocatedJobs";
import type { PriorityFilter } from "@/types/planner";
import { sortUnallocatedJobs } from "@/utils/planner";

import UnallocatedJobsList from "./UnallocatedJobsList";

// CONSTANTS
const sortedJobs = sortUnallocatedJobs(UNALLOCATED_JOBS);

// CMP CMP CMP
const ReadyToScheduleSection = () => {
  // VARS
  const [filter, setFilter] = useState<PriorityFilter>("all");
  const shownJobs = sortedJobs.filter(
    ({ priority }) => filter === "all" || priority === filter,
  );

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <SectionCard
      title="Ready to schedule"
      icon={List}
      action={
        <span className="text-muted-foreground">
          {UNALLOCATED_JOBS.length} jobs
        </span>
      }
    >
      <div className="flex flex-col gap-3">
        <div className="overflow-x-auto overflow-y-hidden">
          <SegmentedToggle
            options={PRIORITY_FILTERS}
            value={filter}
            onChange={setFilter}
            ariaLabel="Filter jobs by priority"
          />
        </div>
        <UnallocatedJobsList jobs={shownJobs} isFiltered={filter !== "all"} />
        <p className="text-muted-foreground">
          Overdue first, then by priority and deadline. Drag a card onto a gang
          and day, or press Schedule.
        </p>
      </div>
    </SectionCard>
  );
};

export default ReadyToScheduleSection;

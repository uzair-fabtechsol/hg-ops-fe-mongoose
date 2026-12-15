// IMPORTS
import { Check } from "lucide-react";

import type { UnallocatedJob } from "@/types/planner";

import UnallocatedJobCard from "./UnallocatedJobCard";

// TYPES
type UnallocatedJobsListProps = {
  jobs: UnallocatedJob[];
  // True when a priority filter is hiding some of the jobs
  isFiltered: boolean;
};

// CMP CMP CMP
const UnallocatedJobsList = ({
  jobs,
  isFiltered,
}: UnallocatedJobsListProps) => {
  // VARS

  // FUNCTIONS

  // JSX JSX JSX
  if (jobs.length === 0) {
    return (
      <div className="flex flex-col items-center gap-2 py-6 text-muted-foreground">
        <Check className="size-5" />
        <p className="font-semibold">
          Nothing waiting{isFiltered ? " in this category" : ""}.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {jobs.map((job) => (
        <UnallocatedJobCard key={job.id} job={job} />
      ))}
    </div>
  );
};

export default UnallocatedJobsList;

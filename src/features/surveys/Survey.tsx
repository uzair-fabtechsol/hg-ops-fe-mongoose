// IMPORTS
import { Check } from "lucide-react";
import { useSearchParams } from "react-router";

import EmptyState from "@/components/common/EmptyState";
import { Button } from "@/components/ui/button";
import { UNALLOCATED_JOBS } from "@/dummy-data/planner/unallocatedJobs";

import SurveyWorkspace from "./SurveyWorkspace";

// CMP CMP CMP
const Survey = () => {
  // VARS
  const [searchParams] = useSearchParams();
  const jobRef = searchParams.get("job");

  // A missing or unknown job falls back to the first job to survey
  const job =
    UNALLOCATED_JOBS.find(({ ref }) => ref === jobRef) ?? UNALLOCATED_JOBS[0];

  // FUNCTIONS

  // JSX JSX JSX
  if (!job) {
    return (
      <EmptyState
        icon={Check}
        title="No jobs to survey"
        description="Every job already has a gang."
        action={<Button to="/surveys/jobs-to-survey">Back to jobs</Button>}
      />
    );
  }

  // The key gives every job its own survey, so nothing carries over when the job changes
  return <SurveyWorkspace key={job.ref} job={job} />;
};

export default Survey;

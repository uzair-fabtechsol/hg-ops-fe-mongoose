import { useParams } from "react-router";

import { OPERATIVE_JOBS } from "@/dummy-data/operative/jobs";
import JobWorkspace from "@/features/operative/JobWorkspace";

// CMP
const OperativeJobDetailPage = () => {
  // VARS
  const { id = "" } = useParams();

  // NOTE: the sample data has a few jobs, so a real job ID shows the first one until the job API is integrated
  const job = OPERATIVE_JOBS.find(({ ref }) => ref === id) ?? OPERATIVE_JOBS[0];

  // FUNCTIONS

  // JSX
  return <JobWorkspace key={job.ref} job={job} />;
};

export default OperativeJobDetailPage;

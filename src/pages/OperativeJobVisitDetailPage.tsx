import { useParams } from "react-router";

import { OPERATIVE_JOBS } from "@/dummy-data/operative/jobs";
import JobWorkspace from "@/features/operative/JobWorkspace";

// CMP
const OperativeJobVisitDetailPage = () => {
  // VARS
  const { id = "" } = useParams();

  // NOTE: the sample data has a few jobs, so a real job ID shows the first one until the visit is read from the API
  const job = OPERATIVE_JOBS.find(({ ref }) => ref === id) ?? OPERATIVE_JOBS[0];

  // FUNCTIONS

  // JSX
  // TODO: read the visit (useGetJobVisitDetails) and show its data instead of the sample job
  return <JobWorkspace key={job.ref} job={job} />;
};

export default OperativeJobVisitDetailPage;

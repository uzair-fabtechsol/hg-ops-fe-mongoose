import { useParams } from "react-router";

import { OPERATIVE_JOBS } from "@/dummy-data/operative/jobs";
import JobWorkspace from "@/features/operative/JobWorkspace";

// CMP
const OperativeJobVisitDetailPage = () => {
  // VARS
  const { id = "", visitId = "" } = useParams();

  // NOTE: the sample data has a few jobs, so a real job ID shows the first one until the job's other tabs are read from the API
  const job = OPERATIVE_JOBS.find(({ ref }) => ref === id) ?? OPERATIVE_JOBS[0];

  // FUNCTIONS

  // JSX
  // TODO: read the photos, notes, materials, SOR codes and RAMS tabs from the API instead of the sample job
  return <JobWorkspace key={visitId} job={job} jobId={id} visitId={visitId} />;
};

export default OperativeJobVisitDetailPage;

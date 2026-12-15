import { useParams } from "react-router";

import { JOB_DETAILS } from "@/dummy-data/planner/jobDetails";
import JobDetail from "@/features/planner/JobDetail";
import JobRecordDetails from "@/features/planner/JobRecordDetails";

// CMP
const PlannerJobDetailPage = () => {
  // VARS
  const { id = "" } = useParams();
  // NOTE: a real job has a 24 character ID. The sample screens link with a reference.
  const isRealJob = /^[0-9a-f]{24}$/i.test(id);

  // NOTE: the sample data has three jobs, so any other reference shows the first one
  const job = JOB_DETAILS.find(({ ref }) => ref === id) ?? JOB_DETAILS[0];

  // FUNCTIONS

  // JSX
  if (isRealJob) return <JobRecordDetails key={id} jobId={id} />;

  return <JobDetail key={job.ref} job={job} />;
};

export default PlannerJobDetailPage;

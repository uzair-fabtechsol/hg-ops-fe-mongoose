import { Layers } from "lucide-react";
import { useParams } from "react-router";

import EmptyState from "@/components/common/EmptyState";
import PageFlexCol from "@/components/common/PageFlexCol";
import { Button } from "@/components/ui/button";
import { SCAF_OP_JOB_DETAILS } from "@/dummy-data/scaf-op/jobDetails";
import { SCAF_OP_JOBS } from "@/dummy-data/scaf-op/jobs";
import JobRun from "@/features/scaf-op/JobRun";

// CMP CMP CMP
const ScafOpJobPage = () => {
  // VARS
  const { id } = useParams();
  const job = SCAF_OP_JOBS.find((scafOpJob) => scafOpJob.id === id);
  const detail = SCAF_OP_JOB_DETAILS.find((row) => row.id === id);

  // FUNCTIONS

  // JSX JSX JSX
  if (!job || !detail) {
    return (
      <PageFlexCol backButton>
        <EmptyState
          icon={Layers}
          title="Job not found"
          description="This scaffold is not on the list of the gang today."
          action={<Button to="/scaf-op/jobs">My scaffolds</Button>}
        />
      </PageFlexCol>
    );
  }

  return <JobRun key={job.id} job={job} detail={detail} />;
};

export default ScafOpJobPage;

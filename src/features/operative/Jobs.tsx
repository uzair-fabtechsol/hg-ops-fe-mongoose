// IMPORTS
import { Key, Users } from "lucide-react";
import { useSearchParams } from "react-router";

import PageFlexCol from "@/components/common/PageFlexCol";
import PageHeader from "@/components/common/PageHeader";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { GANG_LABEL, OPERATIVE_JOBS } from "@/dummy-data/operative/jobs";

import JobWorkspace from "./JobWorkspace";
import OperativeClockBanner from "./OperativeClockBanner";
import OperativeJobCard from "./OperativeJobCard";

// CMP CMP CMP
const Jobs = () => {
  // VARS
  const [searchParams] = useSearchParams();
  const openJob = OPERATIVE_JOBS.find(
    ({ ref }) => ref === searchParams.get("job"),
  );

  // FUNCTIONS

  // JSX JSX JSX
  // A job in the address opens that job, otherwise the list of the day is shown
  if (openJob) return <JobWorkspace key={openJob.ref} job={openJob} />;

  return (
    <PageFlexCol>
      <Alert variant="info">
        <Users />
        <AlertDescription>
          <b>This is the shared gang tablet.</b> Your Operative Leader runs it
          for the whole gang: clocking in and out, starting and closing each
          job. You read the day&apos;s work here and add photos, notes and
          materials when the leader asks.
        </AlertDescription>
      </Alert>

      <OperativeClockBanner />

      <PageHeader
        pageHeading="Today's jobs"
        pageDescription={`Jobs assigned to ${GANG_LABEL}`}
      />

      <Alert variant="info">
        <Key />
        <AlertDescription>
          Start/End Job is done by your Operative Leader. You can add photos,
          notes and materials once the visit is open.
        </AlertDescription>
      </Alert>

      <div className="flex flex-col gap-3">
        {OPERATIVE_JOBS.map((job, index) => (
          <OperativeJobCard key={job.ref} job={job} number={index + 1} />
        ))}
      </div>
    </PageFlexCol>
  );
};

export default Jobs;

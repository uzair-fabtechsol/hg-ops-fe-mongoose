// IMPORTS
import { TriangleAlert } from "lucide-react";
import { useEffect, useState } from "react";

import ClockPanel from "@/components/common/ClockPanel";
import MyDayPanel from "@/components/common/MyDayPanel";
import PageFlexCol from "@/components/common/PageFlexCol";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { toast } from "@/components/ui/toast";
import {
  SCAF_OP_OPEN_JOB_REF,
  SCAF_OP_TODAY_LABEL,
  SCAF_OP_USER,
} from "@/dummy-data/scaf-op/clock";
import type { JobVisit } from "@/types/ui";

// TYPES
type JobOn = { job: string; since: Date };

// CMP CMP CMP
const MyClock = () => {
  // VARS
  const [now, setNow] = useState(() => new Date());
  const [clockedInAt, setClockedInAt] = useState<Date | null>(null);
  const [clockedOutAt, setClockedOutAt] = useState<Date | null>(null);
  const [onJob, setOnJob] = useState<JobOn | null>(null);
  const [visits, setVisits] = useState<JobVisit[]>([]);

  const isLive = clockedInAt !== null && clockedOutAt === null;

  // The clock ticks every second
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);

    return () => clearInterval(timer);
  }, []);

  // FUNCTIONS
  // Finishes the stretch of work on the current job, the person stays clocked in
  const endVisit = (current: JobOn) => {
    setVisits((list) => [
      ...list,
      { job: current.job, start: current.since, end: new Date() },
    ]);
    setOnJob(null);
  };

  // TODO: record the clock times through the API once the backend is available
  const handleClockIn = () => {
    setClockedInAt(new Date());
    toast.add({
      type: "success",
      title: `Clocked in. Thanks ${SCAF_OP_USER}.`,
    });
  };

  const handleClockOut = () => {
    const leftJob = onJob?.job;

    if (onJob) endVisit(onJob);

    setClockedOutAt(new Date());
    toast.add({
      type: "success",
      title: leftJob
        ? `Clocked out. Left ${leftJob}; the job stays open.`
        : "Clocked out.",
    });
  };

  const handleJoin = () => {
    if (!SCAF_OP_OPEN_JOB_REF) return;

    setOnJob({ job: SCAF_OP_OPEN_JOB_REF, since: new Date() });
    toast.add({ type: "success", title: `You are on ${SCAF_OP_OPEN_JOB_REF}` });
  };

  const handleLeave = () => {
    if (!onJob) return;

    endVisit(onJob);
    toast.add({
      type: "success",
      title: `You have left ${onJob.job}. Still clocked in.`,
    });
  };

  // JSX JSX JSX
  return (
    <PageFlexCol>
      {onJob && isLive && (
        <Alert variant="warning">
          <TriangleAlert />
          <AlertDescription>
            Clocking out takes you off <b>{onJob.job}</b>. The job stays open
            for the rest of the gang; it is not closed.
          </AlertDescription>
        </Alert>
      )}

      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-2">
        <ClockPanel
          headline={`${SCAF_OP_TODAY_LABEL} · ${SCAF_OP_USER}`}
          now={now}
          clockedInAt={clockedInAt}
          clockedOutAt={clockedOutAt}
          onClockIn={handleClockIn}
          onClockOut={handleClockOut}
        />
        <MyDayPanel
          openJobRef={SCAF_OP_OPEN_JOB_REF}
          now={now}
          clockedInAt={clockedInAt}
          clockedOutAt={clockedOutAt}
          visits={visits}
          onJob={onJob}
          onJoin={handleJoin}
          onLeave={handleLeave}
        />
      </div>
    </PageFlexCol>
  );
};

export default MyClock;

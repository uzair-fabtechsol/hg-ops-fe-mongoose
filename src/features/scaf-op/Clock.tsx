// IMPORTS
import { TriangleAlert } from "lucide-react";
import { useEffect, useState } from "react";

import ClockPanel from "@/components/common/ClockPanel";
import PageFlexCol from "@/components/common/PageFlexCol";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import {
  SCAF_OP_OPEN_JOB_REF,
  SCAF_OP_TODAY_LABEL,
} from "@/dummy-data/scaf-op/clock";

import ClockLabourPanel from "./ClockLabourPanel";

// CMP CMP CMP
const Clock = () => {
  // VARS
  const [now, setNow] = useState(() => new Date());
  const [clockedInAt, setClockedInAt] = useState<Date | null>(null);
  const [clockedOutAt, setClockedOutAt] = useState<Date | null>(null);

  const isLive = clockedInAt !== null && clockedOutAt === null;

  // The clock ticks every second
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);

    return () => clearInterval(timer);
  }, []);

  // FUNCTIONS
  // TODO: record the clock times through the API once the backend is available
  const handleClockIn = () => {
    setClockedInAt(new Date());
    toast.add({
      type: "success",
      title: "Clocked in at HQ. Jobs are unlocked.",
    });
  };

  // Clocking out ends the day of this person only, it never closes a job
  const handleClockOut = () => {
    setClockedOutAt(new Date());
    toast.add({ type: "success", title: "Clocked out." });
  };

  // JSX JSX JSX
  return (
    <PageFlexCol>
      {SCAF_OP_OPEN_JOB_REF && isLive && (
        <Alert variant="info">
          <TriangleAlert />
          <AlertDescription className="flex flex-wrap items-center justify-between gap-3">
            <span>
              <b>{SCAF_OP_OPEN_JOB_REF} is open.</b> Clocking out ends your day
              only. Finish and sign off the job when the work is done.
            </span>
            <Button to={`/scaf-op/jobs/${SCAF_OP_OPEN_JOB_REF}`}>
              Open job
            </Button>
          </AlertDescription>
        </Alert>
      )}

      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-2">
        <ClockPanel
          headline={SCAF_OP_TODAY_LABEL}
          now={now}
          clockedInAt={clockedInAt}
          clockedOutAt={clockedOutAt}
          onClockIn={handleClockIn}
          onClockOut={handleClockOut}
        />
        <ClockLabourPanel
          clockedInAt={clockedInAt}
          clockedOutAt={clockedOutAt}
        />
      </div>
    </PageFlexCol>
  );
};

export default Clock;

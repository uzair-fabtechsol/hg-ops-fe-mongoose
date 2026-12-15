// IMPORTS
import { Check, Clock, House } from "lucide-react";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { CLOCK_TIMES } from "@/dummy-data/operative/jobs";

// What the clock of the person looks like today: not clocked in, working, or finished
// CMP CMP CMP
const OperativeClockBanner = () => {
  // VARS
  const { clockedInAt, clockedOutAt } = CLOCK_TIMES;

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <>
      {!clockedInAt && (
        <Alert variant="warning">
          <Clock />
          <AlertDescription className="flex flex-wrap items-center justify-between gap-3">
            <span>
              <b>Clock in first.</b> The gang cannot start the first job until
              everyone has clocked in.
            </span>
            <Button to="/operative/clock">Clock in</Button>
          </AlertDescription>
        </Alert>
      )}

      {clockedInAt && !clockedOutAt && (
        <Alert variant="success">
          <Check />
          <AlertDescription className="flex flex-wrap items-center justify-between gap-3">
            <span>You clocked in at {clockedInAt}.</span>
            <Button variant="outline" to="/operative/clock">
              Clock
            </Button>
          </AlertDescription>
        </Alert>
      )}

      {clockedOutAt && (
        <Alert variant="info">
          <House />
          <AlertDescription>
            Clocked out at {clockedOutAt}. Day finished.
          </AlertDescription>
        </Alert>
      )}
    </>
  );
};

export default OperativeClockBanner;

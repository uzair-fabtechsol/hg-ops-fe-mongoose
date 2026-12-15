// IMPORTS
import { Clock as ClockIcon, House } from "lucide-react";

import StatusBadge from "@/components/common/StatusBadge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { formatClockTime } from "@/utils/date";

// TYPES
type ClockPanelProps = {
  // Small line above the clock, for example the date and the name of the person
  headline: string;
  now: Date;
  clockedInAt: Date | null;
  clockedOutAt: Date | null;
  onClockIn: () => void;
  onClockOut: () => void;
};

// The big clock with the person's status and the Clock in and Clock out buttons
// CMP CMP CMP
const ClockPanel = ({
  headline,
  now,
  clockedInAt,
  clockedOutAt,
  onClockIn,
  onClockOut,
}: ClockPanelProps) => {
  // VARS
  const isLive = clockedInAt !== null && clockedOutAt === null;

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <Card className="rounded-lg">
      <CardContent className="flex flex-col items-center gap-4 text-center">
        <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
          {headline}
        </p>

        <p className="text-6xl font-bold tabular-nums text-primary-light">
          {formatClockTime(now, true)}
        </p>

        {!clockedInAt && <StatusBadge label="Not clocked in" tone="neutral" />}
        {isLive && (
          <StatusBadge
            label={`Clocked in ${formatClockTime(clockedInAt)}`}
            tone="success"
          />
        )}
        {clockedOutAt && (
          <StatusBadge
            label={`Clocked out ${formatClockTime(clockedOutAt)}. Day finished`}
            tone="warning"
          />
        )}

        <div className="flex w-full flex-col gap-3">
          <Button
            fullWidth
            leftIcon={<ClockIcon />}
            disabled={clockedInAt !== null}
            onClick={onClockIn}
          >
            Clock in
          </Button>
          <Button
            fullWidth
            variant="destructive"
            leftIcon={<House />}
            disabled={!isLive}
            onClick={onClockOut}
          >
            Clock out: I&apos;m home
          </Button>
        </div>

        <p className="text-muted-foreground">
          <b>Your working day.</b> Clock in when you start and out when you
          finish. Only you can clock yourself in or out; the gang leader cannot
          do it for you. Moving between jobs, or a job being closed, never
          clocks you out.
        </p>
      </CardContent>
    </Card>
  );
};

export default ClockPanel;

// IMPORTS
import { Check, Clock as ClockIcon, List, Users } from "lucide-react";

import KeyValueList from "@/components/common/KeyValueList";
import Timeline from "@/components/common/Timeline";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

import type { JobVisit, TimelineItem } from "@/types/ui";
import { formatClockTime, formatDuration } from "@/utils/date";

// TYPES
type MyDayPanelProps = {
  now: Date;
  // The job that is open for the gang, so the person can join it. Null when no job is open.
  openJobRef: string | null;
  clockedInAt: Date | null;
  clockedOutAt: Date | null;
  // Finished stretches of work on a job
  visits: JobVisit[];
  // The job the person is on right now, if any
  onJob: { job: string; since: Date } | null;
  onJoin: () => void;
  onLeave: () => void;
};

// The totals of the day, the job the person is on, and the timeline of the day
// CMP CMP CMP
const MyDayPanel = ({
  openJobRef,
  now,
  clockedInAt,
  clockedOutAt,
  visits,
  onJob,
  onJoin,
  onLeave,
}: MyDayPanelProps) => {
  // VARS
  const isLive = clockedInAt !== null && clockedOutAt === null;

  const workMs = clockedInAt
    ? (clockedOutAt ?? now).getTime() - clockedInAt.getTime()
    : 0;
  const jobMs =
    visits.reduce(
      (sum, { start, end }) => sum + (end.getTime() - start.getTime()),
      0,
    ) + (onJob ? now.getTime() - onJob.since.getTime() : 0);

  const timeline: TimelineItem[] = [
    ...(clockedInAt
      ? [{ title: "Clock in", description: formatClockTime(clockedInAt) }]
      : []),
    ...visits.map(({ job, start, end }) => ({
      title: job,
      description: `${formatClockTime(start)} to ${formatClockTime(end)} · ${formatDuration(end.getTime() - start.getTime())}`,
    })),
    ...(onJob
      ? [
          {
            title: `${onJob.job} (now)`,
            description: `since ${formatClockTime(onJob.since)} · ${formatDuration(now.getTime() - onJob.since.getTime())}`,
            tone: "warning" as const,
          },
        ]
      : []),
    clockedOutAt
      ? { title: "Clock out", description: formatClockTime(clockedOutAt) }
      : {
          title: clockedInAt ? "Awaiting clock out" : "Waiting to clock in",
          description: "Pending",
          tone: "warning" as const,
        },
  ];

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <Card className="rounded-lg">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 font-semibold">
          <ClockIcon className="size-4 text-primary-light" />
          My day
        </CardTitle>
      </CardHeader>

      <CardContent className="flex flex-col gap-4">
        <KeyValueList
          items={[
            {
              label: "Clocked in",
              value: clockedInAt ? formatClockTime(clockedInAt) : "–",
            },
            {
              label: "Clocked out",
              value: clockedOutAt ? formatClockTime(clockedOutAt) : "–",
            },
            { label: "Time at work", value: formatDuration(workMs) },
            { label: "Time on jobs", value: formatDuration(jobMs) },
            {
              label: "Other time (travel, waiting)",
              value: formatDuration(workMs - jobMs),
            },
          ]}
        />

        <h3 className="flex items-center gap-2 font-semibold">
          <List className="size-4 text-primary-light" />
          My job time
        </h3>

        {onJob && (
          <Alert variant="success">
            <Check />
            <AlertDescription className="flex flex-wrap items-center justify-between gap-3">
              <span>
                <b>On {onJob.job}</b> since {formatClockTime(onJob.since)}.
                Leaving the job keeps you clocked in so you can move to the next
                one.
              </span>
              <Button variant="outline" onClick={onLeave}>
                Leave job
              </Button>
            </AlertDescription>
          </Alert>
        )}

        {!onJob && isLive && openJobRef && (
          <Alert variant="info">
            <Users />
            <AlertDescription className="flex flex-wrap items-center justify-between gap-3">
              <span>
                <b>{openJobRef} is open.</b> Join it when you start work on it.
              </span>
              <Button onClick={onJoin}>Join job</Button>
            </AlertDescription>
          </Alert>
        )}

        {!onJob && !(isLive && openJobRef) && (
          <Alert variant="info">
            <ClockIcon />
            <AlertDescription>
              {isLive
                ? "No job is open. Your time at work is still being recorded."
                : "Clock in to start recording."}
            </AlertDescription>
          </Alert>
        )}

        <Timeline items={timeline} />

        <p className="text-muted-foreground">
          Time on each job is recorded for you alone and goes straight onto your
          timesheet. Pay is never shown in this app.
        </p>
      </CardContent>
    </Card>
  );
};

export default MyDayPanel;

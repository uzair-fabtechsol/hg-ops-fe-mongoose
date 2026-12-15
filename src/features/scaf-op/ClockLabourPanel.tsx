// IMPORTS
import { List } from "lucide-react";

import KeyValueList from "@/components/common/KeyValueList";
import StatusBadge from "@/components/common/StatusBadge";
import Timeline from "@/components/common/Timeline";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  SCAF_OP_CLOCK_PLACE,
  SCAF_OP_GANG_MEMBERS,
  SCAF_OP_GANG_SIZE,
  SCAF_OP_LABOUR_ROWS,
} from "@/dummy-data/scaf-op/labour";
import type { ScafOpGangMember } from "@/types/scafOp";
import type { StatusBadgeItem, TimelineItem } from "@/types/ui";
import { formatClockTime } from "@/utils/date";

// TYPES
type ClockLabourPanelProps = {
  clockedInAt: Date | null;
  clockedOutAt: Date | null;
};

// HELPER FUNCTIONS
const getMemberStatus = ({
  clockedInAt,
  clockedOutAt,
}: ScafOpGangMember): StatusBadgeItem => {
  if (!clockedInAt) return { label: "Not clocked in", tone: "neutral" };

  if (!clockedOutAt)
    return { label: `Clocked in ${clockedInAt}`, tone: "success" };

  return { label: `Clocked out ${clockedOutAt}`, tone: "warning" };
};

const formatDuration = (minutes: number) =>
  `${Math.floor(minutes / 60)}h ${String(minutes % 60).padStart(2, "0")}m`;

// The gang members, the labour time of each job and the totals of the day
// CMP CMP CMP
const ClockLabourPanel = ({
  clockedInAt,
  clockedOutAt,
}: ClockLabourPanelProps) => {
  // VARS
  // Jobs are only worked on after the clock in
  const rows = clockedInAt ? SCAF_OP_LABOUR_ROWS : [];
  const totalMinutes = rows.reduce((sum, { minutes }) => sum + minutes, 0);
  const personHours = (totalMinutes / 60) * SCAF_OP_GANG_SIZE;

  const timeline: TimelineItem[] = [
    ...(clockedInAt
      ? [
          {
            title: "Clock in",
            description: `${formatClockTime(clockedInAt)} · ${SCAF_OP_CLOCK_PLACE}`,
          },
        ]
      : []),
    ...rows.map(
      ({ jobRef, address, startedAt, endedAt, minutes, isClosed }) => ({
        title: `${jobRef} · ${address}`,
        description: `${startedAt} to ${endedAt ?? "now"} · ${formatDuration(minutes)}${isClosed ? " · closed" : ""}`,
        ...(isClosed ? {} : { tone: "warning" as const }),
      }),
    ),
    clockedOutAt
      ? {
          title: "Clock out",
          description: `${formatClockTime(clockedOutAt)} · home`,
        }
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
          <List className="size-4 text-primary-light" />
          Labour time today
        </CardTitle>
      </CardHeader>

      <CardContent className="flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
            Gang members · they clock themselves
          </p>
          {SCAF_OP_GANG_MEMBERS.map((member) => (
            <div
              key={member.name}
              className="flex items-center justify-between gap-3 border-t pt-2"
            >
              <div>
                <p className="font-semibold">{member.name}</p>
                <p className="text-muted-foreground">
                  {member.onJobRef ? `On ${member.onJobRef}` : "Not on a job"}
                </p>
              </div>
              <StatusBadge {...getMemberStatus(member)} />
            </div>
          ))}
          <p className="text-muted-foreground">
            You cannot clock anyone else in or out. Each operative does it on
            their own device. A job cannot start until everyone has clocked in.
          </p>
        </div>

        <Timeline items={timeline} />

        <KeyValueList
          items={[
            { label: "Time on jobs", value: formatDuration(totalMinutes) },
            {
              label: `Person-hours (${SCAF_OP_GANG_SIZE} operatives)`,
              value: personHours.toFixed(2),
            },
          ]}
        />
      </CardContent>
    </Card>
  );
};

export default ClockLabourPanel;

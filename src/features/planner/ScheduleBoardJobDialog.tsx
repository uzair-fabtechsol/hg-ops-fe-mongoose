// IMPORTS
import AppDialog from "@/components/common/AppDialog";
import KeyValueList from "@/components/common/KeyValueList";
import StatusBadge from "@/components/common/StatusBadge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PRIORITY_TAGS } from "@/constants/planner";
import { BOARD_GANGS } from "@/dummy-data/planner/boardJobs";
import type { BoardJob, BoardJobStatus } from "@/types/planner";
import { formatDayLabel } from "@/utils/date";

// TYPES
type ScheduleBoardJobDialogProps = {
  // The job to show, or null when the dialog is closed
  job: BoardJob | null;
  // The calendar day of the board column the job sits in
  day: Date | null;
  onClose: () => void;
};

// CONSTANTS
const STEPS = ["Unallocated", "Scheduled", "Live", "Done"];

const STATUS_STEP: Record<BoardJobStatus, number> = {
  scheduled: 1,
  live: 2,
  done: 3,
};

// CMP CMP CMP
const ScheduleBoardJobDialog = ({
  job,
  day,
  onClose,
}: ScheduleBoardJobDialogProps) => {
  // VARS

  // FUNCTIONS

  if (!job || !day) return null;

  // JSX JSX JSX
  return (
    <AppDialog
      open
      onClose={onClose}
      variant="info"
      size="lg"
      title={
        <>
          {job.ref} · {job.address}
        </>
      }
      footer={
        <>
          {/* TODO: connect these actions to the job once there is real data */}
          {job.status === "scheduled" && (
            <>
              <Button variant="outline">Back to unallocated</Button>
              <Button variant="outline">Reschedule</Button>
              <Button>Move to Live</Button>
            </>
          )}
          {job.status === "live" && (
            <>
              <Button
                to={`/planner/jobs/${job.ref}/visits/1`}
                variant="outline"
              >
                Open visit
              </Button>
              <Button variant="outline">Back to scheduled</Button>
            </>
          )}
          {job.status === "done" && (
            <Button to={`/planner/jobs/${job.ref}`}>Open job</Button>
          )}
        </>
      }
    >
      <div className="flex flex-wrap gap-2">
        <Badge variant={PRIORITY_TAGS[job.priority].variant}>
          {PRIORITY_TAGS[job.priority].label}
        </Badge>
        {job.deadlineLabel && job.deadlineTone && (
          <StatusBadge label={job.deadlineLabel} tone={job.deadlineTone} />
        )}
        {job.state === "blocked" && (
          <StatusBadge label="RAMS blocked" tone="danger" />
        )}
        {job.state === "overdue" && (
          <StatusBadge label="Overdue" tone="danger" />
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        {STEPS.map((step, index) => (
          <Badge
            key={step}
            variant={
              index === STATUS_STEP[job.status] ? "default" : "secondary"
            }
          >
            {step}
          </Badge>
        ))}
      </div>

      <KeyValueList
        items={[
          { label: "Gang", value: BOARD_GANGS[job.gang].name },
          {
            label: "Appears against",
            value: `${BOARD_GANGS[job.gang].leader} and ${BOARD_GANGS[job.gang].operative}`,
          },
          {
            label: "When",
            value: `${formatDayLabel(day)}, ${job.time}`,
          },
          { label: "Estimate", value: `${job.hours} h` },
        ]}
      />

      {job.status === "scheduled" && (
        <p className="text-muted-foreground">
          Live is normally set when the Operative Leader taps Start Job. Setting
          it here is a planner override and is written to the audit log.
        </p>
      )}
    </AppDialog>
  );
};

export default ScheduleBoardJobDialog;

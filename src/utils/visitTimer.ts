// IMPORTS
import type {
  JobVisitGangAssignment,
  JobVisitGangSnapshot,
  JobVisitTimeSheet,
} from "@/response-types/jobVisitResponseType";
import type { VisitTimerStatus } from "@/types/operative";

// FUNCTION
// The state of a person's timer, from the last event the server recorded
export const getTimerStatus = (
  timeSheet: JobVisitTimeSheet | undefined,
): VisitTimerStatus => {
  const lastEvent = timeSheet?.events.at(-1);

  if (!lastEvent) return "notStarted";
  if (lastEvent.type === "end") return "stopped";
  if (lastEvent.type === "pause") return "paused";

  return "running";
};

// FUNCTION
// NOTE: the time on site is never stored. It is the time from each start or resume to the next pause or end, so it is worked out from the server's event times and keeps counting with the tab closed
export const getWorkedMilliseconds = (
  timeSheet: JobVisitTimeSheet | undefined,
  nowMilliseconds: number,
) => {
  let total = 0;
  let runningSince: number | null = null;

  for (const { type, occurredAt } of timeSheet?.events ?? []) {
    const time = Date.parse(occurredAt);

    if (type === "start" || type === "resume") {
      runningSince = time;
    } else if (runningSince !== null) {
      total += time - runningSince;
      runningSince = null;
    }
  }

  if (runningSince !== null)
    total += Math.max(0, nowMilliseconds - runningSince);

  return total;
};

// FUNCTION
// The person who works for a place in the gang today: the person, or their cover. Nobody while it is not covered.
export const getWorkingUser = ({
  coverStatus,
  userDetails,
  coverUserDetails,
}: JobVisitGangAssignment) => {
  if (coverStatus === "present") return userDetails;

  return coverStatus === "covered" ? coverUserDetails : null;
};

// FUNCTION
export const getWorkingUserIds = (
  gang: JobVisitGangSnapshot | null | undefined,
) =>
  gang
    ? [gang.gangLeader, ...gang.gangMembers].flatMap((assignment) => {
        const user = getWorkingUser(assignment);

        return user ? [user._id] : [];
      })
    : [];

// FUNCTION
// NOTE: the server accepts the leader's work only on a visit that is planned, or ongoing once its timers are started
export const isVisitOpen = (visit: { status: string } | undefined) =>
  visit?.status === "planned" || visit?.status === "ongoing";

// FUNCTION
// NOTE: only the gang leader, on an open visit, is offered the buttons that add a question or a step
export const canShowAddVisitRams = (
  visit: { status: string } | undefined,
  isGangLeader: boolean,
) => isGangLeader && isVisitOpen(visit);

// FUNCTION
// NOTE: the server accepts them only while the timer is started and not stopped (someone is running or paused)
export const isVisitTimerActive = (visit: {
  visitTimeSheet: JobVisitTimeSheet[];
}) =>
  visit.visitTimeSheet.some((sheet) => {
    const status = getTimerStatus(sheet);

    return status === "running" || status === "paused";
  });

// FUNCTION
// NOTE: the server records no work on a visit until the leader submits the arrival at the field
export const hasArrivedAtField = (
  visit: { arrivedAtFieldAt: string | null } | undefined,
) => Boolean(visit?.arrivedAtFieldAt);

// FUNCTION
// Whether the leader can record work now: the timer is started and not stopped, and the gang has arrived
export const canRecordVisitWork = (visit: {
  visitTimeSheet: JobVisitTimeSheet[];
  arrivedAtFieldAt: string | null;
}) => isVisitTimerActive(visit) && hasArrivedAtField(visit);

// FUNCTION
// What the leader has to do before work can be recorded
export const getVisitWorkStep = (
  visit: { visitTimeSheet: JobVisitTimeSheet[] } | undefined,
) =>
  visit && isVisitTimerActive(visit)
    ? "Submit the arrival at the field"
    : "Start the timer";

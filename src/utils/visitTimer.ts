// IMPORTS
import { VISIT_BLOCKED_STEP } from "@/constants/operativeJob";
import type {
  JobVisitGangAssignment,
  JobVisitGangSnapshot,
  JobVisitResponseData,
  JobVisitTimeSheet,
} from "@/response-types/jobVisitResponseType";
import type { VisitTimerStatus, VisitWorkStage } from "@/types/operative";

// FUNCTION
// The state of a person's timer, from the last event the server recorded
export const getTimerStatus = (
  timeSheet: JobVisitTimeSheet | undefined,
): VisitTimerStatus => {
  const lastEvent = timeSheet?.events.at(-1);

  // NOTE: old scaffolding requests saved sheets that hold only a pause, with no start
  if (!timeSheet?.startedAt || !lastEvent) return "notStarted";
  if (lastEvent.type === "end") return "stopped";
  if (lastEvent.type === "pause") return "paused";

  return "running";
};

// FUNCTION
// NOTE: the server saves the minutes worked only once a timer stops. Until then, and on a sheet without them, the time is worked out from each start or resume to the next pause or end, so it keeps counting with the tab closed
export const getWorkedMilliseconds = (
  timeSheet: JobVisitTimeSheet | undefined,
  nowMilliseconds: number,
) => {
  const savedMinutes = timeSheet?.totalMinutesWorked;

  if (typeof savedMinutes === "number") return savedMinutes * 60_000;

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
// NOTE: a blocked visit accepts no work, and no timer start or resume, until a planner removes the block
export const isVisitBlocked = (
  visit: Pick<JobVisitResponseData, "plannerBlock"> | undefined,
) => visit?.plannerBlock?.status === "blocked";

// FUNCTION
// The first step still missing before a stage, null when nothing is missing
// NOTE: the server asks for the arrival, then every safety answer, then a before photo, and completes a visit only with an after photo and a summary
export const getVisitMissingStep = (
  visit: JobVisitResponseData,
  stage: VisitWorkStage,
) => {
  if (isVisitBlocked(visit)) return VISIT_BLOCKED_STEP;
  if (!hasArrivedAtField(visit)) return "Submit the arrival at the field";
  if (stage === "rams") return null;

  if (visit.riskAssessments.some(({ answer }) => !answer))
    return "Answer every safety question";
  if (stage === "beforePhotos") return null;

  if (visit.beforePhotos.length === 0) return "Add a before photo";
  if (stage === "work") return null;

  if (visit.afterPhotos.length === 0) return "Add an after photo";

  return visit.summary === null ? "Write the summary" : null;
};

// FUNCTION
// The same, for work that also needs the timer started and not stopped. A visit still loading counts as not started
export const getVisitWorkStep = (
  visit: JobVisitResponseData | undefined,
  stage: VisitWorkStage,
) => {
  // NOTE: the timers of a blocked visit cannot be started, so the block is named first
  if (isVisitBlocked(visit)) return VISIT_BLOCKED_STEP;

  return visit && isVisitTimerActive(visit)
    ? getVisitMissingStep(visit, stage)
    : "Start the timer";
};

// FUNCTION
// NOTE: after the first approval the server accepts no correction of any time of the visit
export const hasApprovedTimeSheet = (timeSheets: JobVisitTimeSheet[]) =>
  timeSheets.some(({ timeSheetApproved }) => timeSheetApproved);

// FUNCTION
// The approved time typed as hours and minutes, in minutes
export const toApprovedMinutes = ({
  hours,
  minutes,
}: {
  hours: string;
  minutes: string;
}) => Number(hours) * 60 + Number(minutes);

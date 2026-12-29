// IMPORTS
import { NO_REFERENCE_LABEL } from "@/constants/job";
import { EMPTY_VALUE } from "@/constants/ui";
import type { JobVisitResponseData } from "@/response-types/jobVisitResponseType";
import { formatDuration } from "@/utils/date";
import {
  camelToTitleCase,
  formatDate,
  formatDateTime,
  formatUtcDate,
} from "@/utils/format";

// What the job visit details page shows

// FUNCTION
export const getOutcomeLabel = (outcome: JobVisitResponseData["outcome"]) => {
  if (!outcome) return EMPTY_VALUE;

  const type = camelToTitleCase(outcome.type);

  return outcome.description ? `${type}: ${outcome.description}` : type;
};

// FUNCTION
// The arrival time, with how long after the leader's timer started the gang arrived
const getArrivalLabel = ({
  arrivedAtFieldAt,
  visitTimeSheet,
}: JobVisitResponseData) => {
  if (!arrivedAtFieldAt) return EMPTY_VALUE;

  // NOTE: only the leader can start timers, so the leader's time sheet is the one its own person started. This also covers a stand-in leader.
  const leaderStartedAt = visitTimeSheet?.find(
    ({ userDetails, events }) =>
      userDetails && events[0]?.byUserDetails?._id === userDetails._id,
  )?.startedAt;
  const arrival = formatDateTime(arrivedAtFieldAt);

  if (!leaderStartedAt) return arrival;

  const travelTime =
    new Date(arrivedAtFieldAt).getTime() - new Date(leaderStartedAt).getTime();

  return `${arrival} (${formatDuration(travelTime)} after start)`;
};

// FUNCTION
export const getVisitItems = (visit: JobVisitResponseData) => [
  { label: "Visit code", value: visit.code },
  { label: "Visit date", value: formatUtcDate(visit.visitDate) },
  { label: "Visit number", value: `#${visit.visitNumber}` },
  { label: "Status", value: camelToTitleCase(visit.status) },
  {
    label: "Date range",
    value: visit.isOutOfRange ? "Out of range" : "In range",
  },
  { label: "Arrived at field", value: getArrivalLabel(visit) },
  { label: "Outcome", value: getOutcomeLabel(visit.outcome) },
  { label: "Notes", value: visit.notes ?? EMPTY_VALUE },
  { label: "Created", value: formatDate(visit.createdAt) },
  { label: "Updated", value: formatDate(visit.updatedAt) },
];

// FUNCTION
export const getVisitJobItems = ({
  jobDetails,
}: Pick<JobVisitResponseData, "jobDetails">) =>
  jobDetails
    ? [
        { label: "Title", value: jobDetails.title },
        { label: "Job code", value: jobDetails.code },
        {
          label: "Connect reference",
          value: jobDetails.connectReference ?? NO_REFERENCE_LABEL,
        },
        { label: "Address", value: jobDetails.address },
        { label: "Job type", value: camelToTitleCase(jobDetails.jobType) },
        { label: "Source", value: camelToTitleCase(jobDetails.source) },
        { label: "Status", value: camelToTitleCase(jobDetails.status) },
      ]
    : [];

// FUNCTION
export const getVisitGangItems = ({
  gangDetails,
}: Pick<JobVisitResponseData, "gangDetails">) =>
  gangDetails
    ? [
        { label: "Gang code", value: gangDetails.gangCode },
        { label: "Trade", value: camelToTitleCase(gangDetails.type) },
        { label: "Status", value: camelToTitleCase(gangDetails.status) },
      ]
    : [];

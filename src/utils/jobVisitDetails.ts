// IMPORTS
import { NO_REFERENCE_LABEL } from "@/constants/job";
import { EMPTY_VALUE } from "@/constants/ui";
import type { JobVisitResponseData } from "@/response-types/jobVisitResponseType";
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
export const getVisitItems = (visit: JobVisitResponseData) => [
  { label: "Visit code", value: visit.code },
  { label: "Visit date", value: formatUtcDate(visit.visitDate) },
  { label: "Visit number", value: `#${visit.visitNumber}` },
  { label: "Status", value: camelToTitleCase(visit.status) },
  {
    label: "Date range",
    value: visit.isOutOfRange ? "Out of range" : "In range",
  },
  {
    label: "Arrived at field",
    value: visit.arrivedAtFieldAt
      ? formatDateTime(visit.arrivedAtFieldAt)
      : EMPTY_VALUE,
  },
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

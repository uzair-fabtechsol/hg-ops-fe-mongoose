// IMPORTS
import { Check, Key } from "lucide-react";
import { useState } from "react";

import EmptyState from "@/components/common/EmptyState";
import PageFlexCol from "@/components/common/PageFlexCol";
import PageHeader from "@/components/common/PageHeader";
import SegmentedToggle from "@/components/common/SegmentedToggle";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { PRIORITY_ORDER, SURVEY_FILTER_LABELS } from "@/constants/surveys";
import { UNALLOCATED_JOBS } from "@/dummy-data/planner/unallocatedJobs";
import { SURVEY_STATUSES } from "@/dummy-data/surveys/surveyStatuses";
import type { UnallocatedJob } from "@/types/planner";
import type { SurveyStatus, SurveyStatusFilter } from "@/types/surveys";

import SurveyJobCard from "./SurveyJobCard";

// HELPER FUNCTIONS
const getStatus = ({ ref }: UnallocatedJob): SurveyStatus =>
  SURVEY_STATUSES[ref] ?? "new";

// Overdue jobs first, then the most urgent priority, then the nearest deadline
const compareJobs = (first: UnallocatedJob, second: UnallocatedJob) =>
  Number(first.deadlineDays >= 0) - Number(second.deadlineDays >= 0) ||
  PRIORITY_ORDER.indexOf(first.priority) -
    PRIORITY_ORDER.indexOf(second.priority) ||
  first.deadlineDays - second.deadlineDays;

// CMP CMP CMP
const JobsToSurvey = () => {
  // VARS
  const [filter, setFilter] = useState<SurveyStatusFilter>("all");

  const countOf = (status: SurveyStatusFilter) =>
    status === "all"
      ? UNALLOCATED_JOBS.length
      : UNALLOCATED_JOBS.filter((job) => getStatus(job) === status).length;

  const filterOptions = (
    Object.keys(SURVEY_FILTER_LABELS) as SurveyStatusFilter[]
  ).map((status) => ({
    value: status,
    label: `${SURVEY_FILTER_LABELS[status]} · ${countOf(status)}`,
  }));

  const jobs = UNALLOCATED_JOBS.filter(
    (job) => filter === "all" || getStatus(job) === filter,
  ).sort(compareJobs);

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <PageFlexCol>
      <PageHeader
        pageHeading="Jobs to survey"
        pageDescription="Unallocated roofing jobs the planners are waiting to plan. Survey them, then submit your findings."
      />

      <Alert variant="info">
        <Key />
        <AlertDescription>
          Pre-surveys only: you do not clock in, run jobs or monitor gangs here.
          Planners allocate the work once your survey is in.
        </AlertDescription>
      </Alert>

      <div className="flex flex-col gap-4">
        <div className="overflow-x-auto overflow-y-hidden">
          <SegmentedToggle
            options={filterOptions}
            value={filter}
            onChange={setFilter}
            ariaLabel="Filter jobs by survey status"
          />
        </div>

        {jobs.length === 0 ? (
          <EmptyState
            icon={Check}
            title="Nothing to survey"
            description="Every job already has a gang."
          />
        ) : (
          <div className="flex flex-col gap-3">
            {jobs.map((job, index) => (
              <SurveyJobCard
                key={job.ref}
                job={job}
                number={index + 1}
                status={getStatus(job)}
              />
            ))}
          </div>
        )}
      </div>
    </PageFlexCol>
  );
};

export default JobsToSurvey;

// IMPORTS
import { AlertTriangle, Clock, List, Play, Users } from "lucide-react";
import { Link } from "react-router";

import CardGrid from "@/components/common/CardGrid";
import PageFlexCol from "@/components/common/PageFlexCol";
import PageHeader from "@/components/common/PageHeader";
import StatCard from "@/components/common/StatCard";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  SCAF_OP_DO_NOT_USE,
  SCAF_OP_JOBS,
  SCAF_OP_JOBS_CLOCKED_IN_AT,
  SCAF_OP_JOBS_CREW,
  SCAF_OP_JOBS_DAY_LABEL,
} from "@/dummy-data/scaf-op/jobs";

import JobCard from "./JobCard";

// CMP CMP CMP
const Jobs = () => {
  // VARS
  const closedCount = SCAF_OP_JOBS.filter(
    ({ state }) => state === "done",
  ).length;
  const openJob = SCAF_OP_JOBS.find(
    ({ state }) => state !== "sched" && state !== "done",
  );
  const isClockedIn = !!SCAF_OP_JOBS_CLOCKED_IN_AT;

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <PageFlexCol>
      <PageHeader
        pageHeading="My scaffolds"
        pageDescription={SCAF_OP_JOBS_DAY_LABEL}
      />

      <Alert variant="info">
        <Users />
        <AlertDescription>
          <b>One tablet for gang S1.</b> A. Walker (lead) and K. Doyle. Labour
          time is tracked for each job automatically.
        </AlertDescription>
      </Alert>

      {isClockedIn && (
        <Alert variant="success">
          <Clock />
          <AlertDescription>
            Clocked in at {SCAF_OP_JOBS_CLOCKED_IN_AT}. Close each job (finish
            and sign off) before the next.
          </AlertDescription>
        </Alert>
      )}
      {!isClockedIn && (
        <Alert variant="warning">
          <Clock />
          <AlertDescription className="flex flex-wrap items-center justify-between gap-3">
            <span>
              <b>Clock in at HQ</b> to unlock your jobs.
            </span>
            <Button to="/scaf-op/clock">Clock in</Button>
          </AlertDescription>
        </Alert>
      )}

      <Link to="/scaf-op/do-not-use">
        <Alert variant="destructive">
          <AlertTriangle />
          <AlertDescription>
            <b>{SCAF_OP_DO_NOT_USE.id} · Do Not Use.</b>{" "}
            {SCAF_OP_DO_NOT_USE.text}
          </AlertDescription>
        </Alert>
      </Link>

      <CardGrid columns={3}>
        <StatCard
          label="Jobs today"
          value={SCAF_OP_JOBS.length}
          icon={List}
          description={`${closedCount} closed`}
        />
        <StatCard
          label="Open job"
          value={openJob?.id ?? "None"}
          icon={Play}
          description={openJob ? "Close it first" : "Pick the next job"}
        />
        <StatCard
          label="Gang on site"
          value={SCAF_OP_JOBS_CREW.join(" · ")}
          icon={Users}
          description={isClockedIn ? "Both clocked in" : "Not clocked in"}
        />
      </CardGrid>

      <PageHeader
        pageHeading="In order"
        pageDescription="Work the jobs in this order. Close the open job before the next one unlocks."
      />

      <div className="flex flex-col gap-3">
        {SCAF_OP_JOBS.map((job, index) => (
          <JobCard
            key={job.id}
            job={job}
            number={index + 1}
            isLocked={!!openJob && job.state === "sched" && isClockedIn}
          />
        ))}
      </div>

      <div className="flex flex-wrap gap-3">
        <Button to="/scaf-op/clock">
          <Clock /> Clock and labour time
        </Button>
      </div>

      <p className="text-xs text-muted-foreground">
        No pay or cost information is shown.
      </p>
    </PageFlexCol>
  );
};

export default Jobs;

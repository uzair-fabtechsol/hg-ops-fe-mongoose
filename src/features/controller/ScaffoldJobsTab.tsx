// IMPORTS
import {
  Activity,
  Check,
  Layers,
  List,
  TriangleAlert,
  Users,
} from "lucide-react";
import { useState } from "react";
import { Link } from "react-router";

import AppTable from "@/components/common/AppTable";
import CardGrid from "@/components/common/CardGrid";
import KeyValueList from "@/components/common/KeyValueList";
import PageFlexCol from "@/components/common/PageFlexCol";
import PageHeader from "@/components/common/PageHeader";
import SectionCard from "@/components/common/SectionCard";
import SegmentedToggle from "@/components/common/SegmentedToggle";
import StatCard from "@/components/common/StatCard";
import StatusBadge from "@/components/common/StatusBadge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { toast } from "@/components/ui/toast";
import {
  GANG_FULL_LOAD,
  GANG_MEMBERS,
  JOB_STAGES,
  SCAFFOLD_JOBS,
} from "@/dummy-data/controller/scaffoldJobs";
import { cn } from "@/lib/utils";
import type { JobStage, ScaffoldJobRow } from "@/types/controller";
import type { AppTableColumn, StatusTone } from "@/types/ui";

// TYPES
type JobFilter = "all" | "do-not-use" | JobStage;

// CONSTANTS
const STAGE_TONES: Record<JobStage, StatusTone> = {
  alloc: "warning",
  erect: "warning",
  handed: "warning",
  live: "success",
  dismantle: "warning",
  struck: "neutral",
};

// What the gang is doing, for stages that have no button for the controller
const WAITING_TEXT: Partial<Record<JobStage, string>> = {
  alloc: "Waiting for the gang to start",
  erect: "Gang erecting",
  dismantle: "Gang striking",
};

// The controller moves a scaffold on from these two stages
const ADVANCE_LABELS: Partial<Record<JobStage, string>> = {
  handed: "Hand to client: set Live",
  live: "Authorise strike",
};

const GANGS = ["S1", "S2"] as const;

// HELPER FUNCTIONS
const isDoNotUse = ({ safety }: ScaffoldJobRow) => safety.kind === "do-not-use";

const getStageIndex = (stage: JobStage) =>
  JOB_STAGES.findIndex(({ value }) => value === stage);

const matchesFilter = (job: ScaffoldJobRow, filter: JobFilter) => {
  if (filter === "all") return true;
  if (filter === "do-not-use") return isDoNotUse(job);
  return job.stage === filter;
};

// CMP CMP CMP
const ScaffoldJobsTab = () => {
  // VARS
  const [jobs, setJobs] = useState(SCAFFOLD_JOBS);
  const [filter, setFilter] = useState<JobFilter>("all");

  const countStage = (stage: JobStage) =>
    jobs.filter((job) => job.stage === stage).length;
  const doNotUseCount = jobs.filter(isDoNotUse).length;

  const filterOptions: { value: JobFilter; label: string }[] = [
    { value: "all", label: `All · ${jobs.length}` },
    ...JOB_STAGES.map(({ value, label }) => ({
      value,
      label: `${label} · ${countStage(value)}`,
    })),
    { value: "do-not-use", label: "Do Not Use" },
  ];

  const rows = jobs.filter((job) => matchesFilter(job, filter));

  // FUNCTIONS
  const handleAdvance = (scaffold: string) => {
    setJobs((current) =>
      current.map((job) =>
        job.scaffold === scaffold
          ? { ...job, stage: JOB_STAGES[getStageIndex(job.stage) + 1].value }
          : job,
      ),
    );
    toast.add({ type: "success", title: `${scaffold} moved on` });
  };

  const columns: AppTableColumn<ScaffoldJobRow>[] = [
    {
      key: "scaffold",
      label: "Scaffold",
      render: ({ scaffold, source }) => (
        <div className="flex flex-col">
          <Link
            to={`/controller/scaffolds/${scaffold}`}
            className="font-semibold hover:underline"
          >
            {scaffold}
          </Link>
          {source && (
            <span className="text-muted-foreground">from {source}</span>
          )}
        </div>
      ),
    },
    {
      key: "site",
      label: "Site",
      render: ({ site, bookedDay }) => (
        <div className="flex flex-col">
          <span>{site}</span>
          {bookedDay && (
            <span className="text-muted-foreground">Booked: {bookedDay}</span>
          )}
        </div>
      ),
    },
    {
      key: "gang",
      label: "Gang / member",
      render: ({ gang, member }) => (
        <div className="flex flex-col">
          <span>{gang}</span>
          <span className="text-muted-foreground">{member}</span>
        </div>
      ),
    },
    {
      key: "stage",
      label: "Stage",
      render: (job) => {
        const stageIndex = getStageIndex(job.stage);

        return (
          <div className="flex flex-col items-start gap-1.5">
            <StatusBadge
              label={JOB_STAGES[stageIndex].label}
              tone={STAGE_TONES[job.stage]}
            />
            <div className="flex gap-1">
              {JOB_STAGES.map(({ value }, index) => (
                <span
                  key={value}
                  className={cn(
                    "h-1 w-5 rounded-full bg-muted",
                    index < stageIndex && "bg-success",
                    index === stageIndex &&
                      (isDoNotUse(job) ? "bg-destructive" : "bg-primary"),
                  )}
                />
              ))}
            </div>
          </div>
        );
      },
    },
    {
      key: "safety",
      label: "Safety",
      render: ({ safety }) => {
        if (safety.kind === "do-not-use") {
          return (
            <div className="flex flex-col items-start gap-0.5">
              <StatusBadge label="Do Not Use" tone="danger" />
              <span className="text-muted-foreground">
                Failed {safety.failedOn}
              </span>
            </div>
          );
        }

        if (safety.kind === "not-inspected") {
          return <StatusBadge label="Not inspected yet" tone="neutral" />;
        }

        return (
          <div className="flex flex-col items-start gap-0.5">
            <StatusBadge
              label="Pass"
              tone={safety.isDueToday ? "warning" : "success"}
            />
            <span className="text-muted-foreground">
              Next due {safety.nextDue}
              {safety.isDueToday && " (today)"}
            </span>
          </div>
        );
      },
    },
    {
      key: "action",
      label: "",
      align: "right",
      render: ({ scaffold, stage }) => (
        <div className="flex items-center justify-end gap-2">
          {stage !== "struck" && (
            <Button
              to={`/controller/scaffolds/${scaffold}/inspection`}
              variant="outline"
            >
              Inspect
            </Button>
          )}

          {ADVANCE_LABELS[stage] ? (
            <Button onClick={() => handleAdvance(scaffold)}>
              {ADVANCE_LABELS[stage]}
            </Button>
          ) : (
            <span className="text-muted-foreground">{WAITING_TEXT[stage]}</span>
          )}
        </div>
      ),
    },
  ];

  // JSX JSX JSX
  return (
    <PageFlexCol>
      <PageHeader
        pageHeading="Scaffold jobs"
        pageDescription="Every allocated scaffold from allocation through erection, handover, live and dismantling. Workload per gang and member, with inspection and safety status."
        pageHeaderRightSection={
          <Button
            to="?tab=erections-queue"
            variant="outline"
            leftIcon={<List />}
          >
            Allocate from queue
          </Button>
        }
      />

      <CardGrid columns={5}>
        <StatCard
          label="Allocated"
          value={countStage("alloc")}
          icon={List}
          description="scaffolds"
        />
        <StatCard
          label="Erecting"
          value={countStage("erect")}
          icon={Layers}
          description="scaffolds"
        />
        <StatCard
          label="Handed over"
          value={countStage("handed")}
          icon={Check}
          description="scaffolds"
        />
        <StatCard
          label="Live"
          value={countStage("live")}
          icon={Activity}
          description="scaffolds"
        />
        <StatCard
          label="Do Not Use"
          value={doNotUseCount}
          icon={TriangleAlert}
          description="failed inspection"
        />
      </CardGrid>

      <CardGrid columns={2}>
        {GANGS.map((gang) => {
          const gangJobs = jobs.filter(
            (job) => job.gang === gang && job.stage !== "struck",
          );

          return (
            <SectionCard
              key={gang}
              title={`Gang ${gang}`}
              icon={Users}
              action={
                <span className="text-muted-foreground">
                  {gangJobs.length} active jobs
                </span>
              }
            >
              <div className="flex flex-col gap-4">
                <Progress
                  value={Math.min(
                    100,
                    (gangJobs.length / GANG_FULL_LOAD) * 100,
                  )}
                  aria-label={`Gang ${gang} workload`}
                />
                <KeyValueList
                  items={GANG_MEMBERS[gang].map((member) => {
                    const count = gangJobs.filter(
                      (job) => job.member === member,
                    ).length;

                    return {
                      label: member,
                      value: `${count} ${count === 1 ? "job" : "jobs"}`,
                    };
                  })}
                />
              </div>
            </SectionCard>
          );
        })}
      </CardGrid>

      <SectionCard title="All scaffold jobs" icon={Layers}>
        <div className="flex flex-col gap-4">
          <div className="overflow-x-auto overflow-y-hidden">
            <SegmentedToggle
              options={filterOptions}
              value={filter}
              onChange={setFilter}
              ariaLabel="Filter scaffold jobs by stage"
            />
          </div>

          <AppTable columns={columns} data={rows} />

          <p className="text-muted-foreground">
            The gang moves a scaffold through erecting and striking on their
            tablet. A handover only completes when you mark its inspection
            report Pass. You hand a scaffold to the client (Live) and authorise
            the strike here. A failed inspection sets Do Not Use. Allocate more
            jobs from the Erections queue; they reach gang S1's tablet.
          </p>
        </div>
      </SectionCard>
    </PageFlexCol>
  );
};

export default ScaffoldJobsTab;

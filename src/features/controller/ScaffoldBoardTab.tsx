// IMPORTS
import { Check, CircleHelp, Clock, List, Users } from "lucide-react";
import { useState } from "react";

import CardGrid from "@/components/common/CardGrid";
import ItemsList from "@/components/common/ItemsList";
import PageFlexCol from "@/components/common/PageFlexCol";
import PageHeader from "@/components/common/PageHeader";
import SectionCard from "@/components/common/SectionCard";
import SegmentedToggle from "@/components/common/SegmentedToggle";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import {
  BOARD_GANG_JOBS,
  BOARD_QUEUE,
  BOARD_QUEUE_TOTAL,
  GANG_LEADS,
  INITIAL_ALLOCATION_LOG,
} from "@/dummy-data/controller/scaffoldBoard";
import type { BoardGangJob } from "@/types/controller";
import type { ItemsListItem } from "@/types/ui";

import ScaffoldBoardCard from "./ScaffoldBoardCard";

// TYPES
type BoardWeek = "this-week" | "next-week";

type Gang = keyof typeof GANG_LEADS;

// CONSTANTS
const WEEK_OPTIONS: { value: BoardWeek; label: string }[] = [
  { value: "this-week", label: "This week" },
  { value: "next-week", label: "Next week" },
];

const GANGS: Gang[] = ["S1", "S2"];

const DEFAULT_HINT =
  "Select an erection from the queue lane to allocate it to S1 or S2.";

// CMP CMP CMP
const ScaffoldBoardTab = () => {
  // VARS
  const [week, setWeek] = useState<BoardWeek>("this-week");
  const [queue, setQueue] = useState(BOARD_QUEUE);
  const [gangJobs, setGangJobs] = useState(BOARD_GANG_JOBS);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [hint, setHint] = useState(DEFAULT_HINT);
  const [log, setLog] = useState<ItemsListItem[]>(
    INITIAL_ALLOCATION_LOG.map((entry) => ({
      ...entry,
      icon: Check,
      tone: "success",
    })),
  );

  const allocatedCount = BOARD_QUEUE.length - queue.length;
  const queueTotal = BOARD_QUEUE_TOTAL - allocatedCount;

  // FUNCTIONS
  const handleSelect = (id: string) => {
    setSelectedId(id);
    setHint(`Allocating ${id}. Now click Allocate here on the S1 or S2 lane.`);
  };

  const handleAllocate = (gang: Gang) => {
    const job = queue.find(({ id }) => id === selectedId);
    if (!job) return;

    const newJob: BoardGangJob = {
      title: job.title,
      description: "Allocated just now",
      status: { label: "Allocated", tone: "warning" },
      action: { label: "Open", to: "?tab=scaffold-jobs" },
    };

    setQueue((current) => current.filter(({ id }) => id !== job.id));
    setGangJobs((current) => ({
      ...current,
      [gang]: [newJob, ...current[gang]],
    }));
    setLog((current) => [
      {
        title: `${job.id} allocated to ${gang}`,
        description: "Controller · just now · audit entry written",
        icon: Check,
        tone: "success",
      },
      ...current,
    ]);
    setSelectedId(null);
    setHint(`${job.id} allocated to ${gang}. Gang tablet updated.`);
    toast.add({ type: "success", title: `${job.id} allocated to ${gang}` });
  };

  // JSX JSX JSX
  return (
    <PageFlexCol>
      <PageHeader
        pageHeading="Scaffold board"
        pageDescription="Click an erection, then click a gang lane to allocate it. Emergencies sit at the top."
        pageHeaderRightSection={
          <div className="flex items-center gap-2">
            <SegmentedToggle
              options={WEEK_OPTIONS}
              value={week}
              onChange={setWeek}
              ariaLabel="Board week"
            />
            <Button
              to="?tab=erections-queue"
              variant="outline"
              leftIcon={<List />}
            >
              Full queue ({queueTotal})
            </Button>
          </div>
        }
      />

      <Alert>
        <CircleHelp />
        <AlertDescription>{hint}</AlertDescription>
      </Alert>

      <CardGrid columns={3}>
        <SectionCard
          title="Unallocated queue"
          icon={List}
          action={
            <span className="text-muted-foreground">
              {queue.length} of {queueTotal}
            </span>
          }
        >
          <div className="flex flex-col gap-2">
            {queue.map(({ id, title, description, tone }) => (
              <ScaffoldBoardCard
                key={id}
                title={title}
                description={description}
                tone={tone}
                isSelected={id === selectedId}
                onSelect={() => handleSelect(id)}
              />
            ))}

            <Button to="?tab=erections-queue" variant="link" className="w-full">
              + {queueTotal - queue.length} more in the queue
            </Button>
          </div>
        </SectionCard>

        {GANGS.map((gang) => (
          <SectionCard
            key={gang}
            title={`Gang ${gang}`}
            icon={Users}
            action={
              <Button
                size="sm"
                disabled={!selectedId}
                onClick={() => handleAllocate(gang)}
              >
                Allocate here
              </Button>
            }
          >
            <div className="flex flex-col gap-2">
              <p className="text-muted-foreground">
                {GANG_LEADS[gang]} · {gangJobs[gang].length} jobs
              </p>

              {gangJobs[gang].map((job) => (
                <ScaffoldBoardCard key={job.title} {...job} />
              ))}
            </div>
          </SectionCard>
        ))}
      </CardGrid>

      <SectionCard title="Allocation log" icon={Clock}>
        <ItemsList items={log} />
      </SectionCard>
    </PageFlexCol>
  );
};

export default ScaffoldBoardTab;

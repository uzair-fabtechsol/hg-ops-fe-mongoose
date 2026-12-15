// IMPORTS
import { Check, Layers, List, TriangleAlert } from "lucide-react";
import { useState } from "react";

import AppFilter from "@/components/common/AppFilter";
import AppSearchBar from "@/components/common/AppSearchBar";
import AppTable from "@/components/common/AppTable";
import CardGrid from "@/components/common/CardGrid";
import PageFlexCol from "@/components/common/PageFlexCol";
import PageHeader from "@/components/common/PageHeader";
import SectionCard from "@/components/common/SectionCard";
import StatCard from "@/components/common/StatCard";
import StatusBadge from "@/components/common/StatusBadge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  ALLOCATED_THIS_WEEK,
  ERECTIONS_QUEUE,
} from "@/dummy-data/controller/erectionsQueue";
import type { ErectionPriority, ErectionQueueRow } from "@/types/controller";
import type { AppFilterItem, AppTableColumn, StatusTone } from "@/types/ui";

// TYPES
type PriorityFilter = ErectionPriority | typeof ALL_PRIORITIES;

// CONSTANTS
const ALL_PRIORITIES = "all";

const PRIORITY_ITEMS: AppFilterItem<PriorityFilter>[] = [
  { itemLabel: "All priorities", itemValue: ALL_PRIORITIES },
  { itemLabel: "Emergency", itemValue: "Emergency" },
  { itemLabel: "Deadline", itemValue: "Deadline" },
  { itemLabel: "Standard", itemValue: "Standard" },
];

const PRIORITY_TONES: Record<ErectionPriority, StatusTone> = {
  Emergency: "danger",
  Deadline: "warning",
  Standard: "neutral",
};

// Requests waiting this many days or more are shown as red or amber
const LONG_WAIT_DAYS = 28;
const MEDIUM_WAIT_DAYS = 14;

const URGENT_COUNT = ERECTIONS_QUEUE.filter(
  ({ priority }) => priority !== "Standard",
).length;

// HELPER FUNCTIONS
const getWaitTone = (waitingDays: number): StatusTone => {
  if (waitingDays >= LONG_WAIT_DAYS) return "danger";
  if (waitingDays >= MEDIUM_WAIT_DAYS) return "warning";
  return "success";
};

const COLUMNS: AppTableColumn<ErectionQueueRow>[] = [
  {
    key: "priority",
    label: "Priority",
    render: ({ priority }) => (
      <StatusBadge label={priority} tone={PRIORITY_TONES[priority]} />
    ),
  },
  {
    key: "request",
    label: "Request",
    render: ({ request }) => <span className="font-semibold">{request}</span>,
  },
  { key: "address", label: "Address" },
  { key: "type", label: "Type" },
  {
    key: "waitingDays",
    label: "Waiting",
    render: ({ waitingDays }) => (
      <StatusBadge
        label={`${waitingDays} days`}
        tone={getWaitTone(waitingDays)}
      />
    ),
  },
  {
    key: "action",
    label: "",
    align: "right",
    render: () => <Button variant="default">Allocate</Button>,
  },
];

// CMP CMP CMP
const ErectionsQueueTab = () => {
  // VARS
  const [priorityFilter, setPriorityFilter] =
    useState<PriorityFilter>(ALL_PRIORITIES);
  const [search, setSearch] = useState("");

  const query = search.trim().toLowerCase();
  const rows = ERECTIONS_QUEUE.filter(
    ({ priority, address, request }) =>
      (priorityFilter === ALL_PRIORITIES || priority === priorityFilter) &&
      `${address} ${request}`.toLowerCase().includes(query),
  );

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <PageFlexCol>
      <PageHeader
        pageHeading="Erections queue"
        pageDescription="Approved scaffolds waiting for a gang. Emergencies and deadlines come first, then oldest."
      />

      <Alert>
        <Layers />
        <AlertTitle>To allocate</AlertTitle>
        <AlertDescription>
          1. Click Allocate on a request → 2. Choose gang S1 or S2 and the day →
          3. Confirm. The gang sees it on their tablet.
        </AlertDescription>
      </Alert>

      <CardGrid columns={3}>
        <StatCard
          label="Waiting for a gang"
          value={ERECTIONS_QUEUE.length}
          icon={List}
          description="approved, not allocated"
        />
        <StatCard
          label="Emergency or deadline"
          value={URGENT_COUNT}
          icon={TriangleAlert}
          description="do these first"
        />
        <StatCard
          label="Allocated this week"
          value={ALLOCATED_THIS_WEEK.total}
          icon={Check}
          description={`S1 ${ALLOCATED_THIS_WEEK.s1} · S2 ${ALLOCATED_THIS_WEEK.s2}`}
        />
      </CardGrid>

      <SectionCard title="Approved requests" icon={List}>
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-end gap-4">
            <AppFilter
              label="Show"
              items={PRIORITY_ITEMS}
              value={priorityFilter}
              onChange={setPriorityFilter}
            />
            <AppSearchBar
              placeholder="Address or Connect reference"
              onChange={setSearch}
              className="min-w-56 flex-1"
            />
          </div>

          <AppTable columns={COLUMNS} data={rows} hasPages />
        </div>
      </SectionCard>

      <p className="text-muted-foreground">
        Prefer to see the week at a glance? Open the{" "}
        <Button
          to="?tab=scaffold-board"
          variant="link"
          className="h-auto p-0 text-sm"
        >
          Scaffold board
        </Button>{" "}
        tab. Scaffold for an outside customer:{" "}
        <Button
          to="?tab=new-standalone-job"
          variant="link"
          className="h-auto p-0 text-sm"
        >
          New standalone job
        </Button>
        .
      </p>
    </PageFlexCol>
  );
};

export default ErectionsQueueTab;

// IMPORTS
import {
  CircleCheck,
  Clock,
  Hourglass,
  Layers,
  Plus,
  ThumbsDown,
  Wrench,
} from "lucide-react";
import { useState } from "react";
import { useSearchParams } from "react-router";

import AppTable from "@/components/common/AppTable";
import CardGrid from "@/components/common/CardGrid";
import PageFlexCol from "@/components/common/PageFlexCol";
import PageHeader from "@/components/common/PageHeader";
import SegmentedToggle from "@/components/common/SegmentedToggle";
import StatCard from "@/components/common/StatCard";
import StatusBadge from "@/components/common/StatusBadge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { toast } from "@/components/ui/toast";
import {
  SCAFFOLD_JOBS,
  SCAFFOLD_STATUS_BADGES,
} from "@/constants/scaffoldRequest";
import { SCAFFOLD_REQUESTS } from "@/dummy-data/planner/scaffoldRequests";
import type {
  ScaffoldRequestDetail,
  ScaffoldRequestValues,
  ScaffoldStage,
} from "@/types/planner";
import type { AppTableColumn, StatCardItem, TimelineItem } from "@/types/ui";
import { formatShortDate, getCurrentTime } from "@/utils/date";

import NewScaffoldRequest from "./NewScaffoldRequest";
import ScaffoldRequestReview from "./ScaffoldRequestReview";

// TYPES
type ScaffoldFilter = "all" | ScaffoldStage;

type ScaffoldView = "list" | "new" | "detail";

// CONSTANTS
// HELPER FUNCTIONS
const getColumns = (
  onOpen: (ref: string) => void,
): AppTableColumn<ScaffoldRequestDetail>[] => [
  {
    key: "ref",
    label: "Request",
    render: ({ ref, raisedBy }) => (
      <div className="flex flex-col">
        <span className="font-semibold">{ref}</span>
        <span className="text-muted-foreground">raised by {raisedBy}</span>
      </div>
    ),
  },
  {
    key: "job",
    label: "Job and site",
    render: ({ job, address }) => (
      <div className="flex flex-col">
        <span>{job}</span>
        <span className="text-muted-foreground">{address}</span>
      </div>
    ),
  },
  {
    key: "location",
    label: "Where and rough size",
    render: ({ location, height, width }) => (
      <div className="flex flex-col">
        <span>{location}</span>
        <span className="text-muted-foreground">
          {height} high x {width} wide
        </span>
      </div>
    ),
  },
  { key: "neededBy", label: "Needed by" },
  { key: "photos", label: "Photos" },
  {
    key: "status",
    label: "Status",
    render: ({ status }) => <StatusBadge {...SCAFFOLD_STATUS_BADGES[status]} />,
  },
  {
    key: "open",
    label: "",
    render: ({ ref }) => (
      <Button variant="outline" onClick={() => onOpen(ref)}>
        Open
      </Button>
    ),
  },
];

// CMP CMP CMP
const ScaffoldRequests = () => {
  // VARS
  // Opened from a job, the new request form starts with that job chosen
  const [searchParams] = useSearchParams();
  const [filter, setFilter] = useState<ScaffoldFilter>("all");
  const [requests, setRequests] = useState(SCAFFOLD_REQUESTS);
  const [view, setView] = useState<ScaffoldView>(
    searchParams.get("new") ? "new" : "list",
  );
  const [selectedRef, setSelectedRef] = useState("");

  const selectedRequest = requests.find(({ ref }) => ref === selectedRef);

  const countByStatus = (status: ScaffoldStage) =>
    requests.filter((request) => request.status === status).length;

  const shownRequests = requests.filter(
    ({ status }) => filter === "all" || status === filter,
  );

  const summary: StatCardItem[] = [
    {
      label: "With the planner",
      value: countByStatus("planner"),
      icon: Clock,
      description: "to review and send",
    },
    {
      label: "Waiting for client",
      value: countByStatus("client"),
      icon: Hourglass,
      description: "not visible to the Controller",
    },
    {
      label: "Approved",
      value: countByStatus("approved") + countByStatus("erecting"),
      icon: CircleCheck,
      description: "with the Controller or being erected",
    },
    {
      label: "Handed over",
      value: countByStatus("ready"),
      icon: Wrench,
      description: "ready to use",
    },
    {
      label: "Declined",
      value: countByStatus("declined"),
      icon: ThumbsDown,
      description: "no scaffold built",
    },
  ];

  const filterOptions: { value: ScaffoldFilter; label: string }[] = [
    { value: "all", label: `All · ${requests.length}` },
    { value: "planner", label: `With planner · ${countByStatus("planner")}` },
    {
      value: "client",
      label: `Waiting for client · ${countByStatus("client")}`,
    },
    { value: "approved", label: `Approved · ${countByStatus("approved")}` },
    {
      value: "erecting",
      label: `Being erected · ${countByStatus("erecting")}`,
    },
    { value: "ready", label: `Handed over · ${countByStatus("ready")}` },
    { value: "declined", label: `Declined · ${countByStatus("declined")}` },
  ];

  // FUNCTIONS
  const handleOpen = (ref: string) => {
    setSelectedRef(ref);
    setView("detail");
  };

  // TODO: save the request through the API once the backend is available
  const handleCreate = (values: ScaffoldRequestValues) => {
    const job = SCAFFOLD_JOBS.find(({ value }) => value === values.job);
    const ref = `SCR-${296 + requests.length}`;
    const stamp = `${formatShortDate(new Date().toISOString())} ${getCurrentTime()}`;

    const request: ScaffoldRequestDetail = {
      ref,
      job: values.job,
      client: job?.client ?? "",
      address: job?.address ?? "",
      raisedBy: "Planner",
      location: values.location.trim(),
      height: `${values.height.trim()} m`,
      width: `${values.width.trim()} m`,
      depth: values.depth.trim() ? `${values.depth.trim()} m` : undefined,
      neededBy: values.neededBy
        ? formatShortDate(values.neededBy)
        : "To be agreed",
      requirements: values.requirements,
      notes: values.notes.trim(),
      photos: values.photos.length,
      status: "planner",
      history: [
        {
          title: `${stamp} · Raised`,
          description: "Planner, from the roofing job",
        },
      ],
    };

    setRequests((current) => [request, ...current]);
    setSelectedRef(ref);
    setView("detail");
    toast.add({ type: "success", title: `${ref} created` });
  };

  const handleStatusChange = (
    ref: string,
    status: ScaffoldStage,
    entry: TimelineItem,
  ) => {
    setRequests((current) =>
      current.map((request) =>
        request.ref === ref
          ? { ...request, status, history: [entry, ...request.history] }
          : request,
      ),
    );
  };

  // JSX JSX JSX
  if (view === "new") {
    return (
      <NewScaffoldRequest
        initialJob={searchParams.get("job") ?? ""}
        onBack={() => setView("list")}
        onCreate={handleCreate}
      />
    );
  }

  if (view === "detail" && selectedRequest) {
    return (
      <ScaffoldRequestReview
        key={selectedRequest.ref}
        request={selectedRequest}
        onBack={() => setView("list")}
        onStatusChange={(status, entry) =>
          handleStatusChange(selectedRequest.ref, status, entry)
        }
      />
    );
  }

  return (
    <PageFlexCol>
      {/* DIVIDER Header ------------------------- */}
      <PageHeader
        pageHeading="Scaffold requests"
        pageDescription="Every scaffold asked for from a roofing job, whether it was raised here or by a gang on site. Open one to see the photos and measurements."
        pageHeaderRightSection={
          <Button leftIcon={<Plus />} onClick={() => setView("new")}>
            New request
          </Button>
        }
      />

      <div className="flex flex-col gap-4">
        <Alert variant="info">
          <Layers />
          <AlertDescription>
            <b>How it works:</b> a scaffold request is a variation. 1 Raised
            (here or on the tablet) → 2 Planner reviews the photos and rough
            measurements → 3 Client approves → 4 It moves into{" "}
            <b>Unallocated Scaffolding</b> automatically for the Controller.
            Nothing reaches the Controller before the client approves.
          </AlertDescription>
        </Alert>

        {/* DIVIDER Summary ------------------------- */}
        <CardGrid columns={5}>
          {summary.map((item) => (
            <StatCard key={item.label} {...item} />
          ))}
        </CardGrid>

        {/* DIVIDER Requests ------------------------- */}
        <Card className="rounded-lg">
          <CardContent className="flex flex-col gap-4">
            <div className="overflow-x-auto overflow-y-hidden">
              <SegmentedToggle
                options={filterOptions}
                value={filter}
                onChange={setFilter}
                ariaLabel="Filter scaffold requests by status"
              />
            </div>

            {shownRequests.length === 0 ? (
              <p className="py-4 text-center text-muted-foreground">
                No requests in this status.
              </p>
            ) : (
              <AppTable columns={getColumns(handleOpen)} data={shownRequests} />
            )}
          </CardContent>
        </Card>

        <p className="text-muted-foreground">Sample data for design review.</p>
      </div>
    </PageFlexCol>
  );
};

export default ScaffoldRequests;

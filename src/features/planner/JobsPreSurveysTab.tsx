// IMPORTS
import { Check, Clock, FileText, TriangleAlert, Undo2 } from "lucide-react";
import { useState } from "react";

import AppTable from "@/components/common/AppTable";
import CardGrid from "@/components/common/CardGrid";
import PageFlexCol from "@/components/common/PageFlexCol";
import PageHeader from "@/components/common/PageHeader";
import SegmentedToggle from "@/components/common/SegmentedToggle";
import StatCard from "@/components/common/StatCard";
import StatusBadge from "@/components/common/StatusBadge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";
import type { AppTableColumn, StatCardItem, StatusTone } from "@/types/ui";

// TYPES
type SurveyStatus = "submitted" | "approved" | "returned" | "draft";

type SurveyFilter = "pending" | "approved" | "returned" | "all";

type SurveySorLine = {
  code: string;
  description: string;
  quantity: string;
};

type Survey = {
  ref: string;
  address: string;
  status: SurveyStatus;
  // Time the survey was submitted or approved, for example "09:40"
  time?: string;
  returnNote?: string;
  notes: string[];
  works: string[];
  variations: string[];
  photoCount: number;
  sor: SurveySorLine[];
  scaffolding: string[];
};

// CONSTANTS
// NOTE: the design starts with no surveys, so these are made-up samples
const INITIAL_SURVEYS: Survey[] = [
  {
    ref: "LBS-48225",
    address: "40 Station Rd, LS12",
    status: "submitted",
    time: "09:40",
    notes: [
      "Rear pitch has around 30 slipped slates. Lead flashing at the chimney is lifting.",
      "Gutter on the left side is sagging, probably the fascia behind it.",
    ],
    works: [
      "Renew defective slates to rear pitch",
      "Replace lead flashing at chimney",
    ],
    variations: ["Replace rotten fascia board, left side · est. £380"],
    photoCount: 6,
    sor: [
      {
        code: "RF-210",
        description: "Renew defective slates, each",
        quantity: "30 each",
      },
      {
        code: "RF-318",
        description: "Replace lead flashing, chimney, each",
        quantity: "1 each",
      },
    ],
    scaffolding: [
      "SCR-301 · Rear elevation, 7 m high x 9 m wide · needed 27 Oct",
    ],
  },
  {
    ref: "LBS-48238",
    address: "8 Chapel Row, LS6",
    status: "submitted",
    time: "10:15",
    notes: ["Complaint job. Water coming in at the bay window."],
    works: ["Refix loose lead flashing above the bay"],
    variations: [],
    photoCount: 3,
    sor: [
      {
        code: "RF-330",
        description: "Refix loose lead flashing, per m",
        quantity: "4 m",
      },
    ],
    scaffolding: [],
  },
  {
    ref: "LBS-48219",
    address: "2 Rose Terrace, LS4",
    status: "approved",
    time: "08:55",
    notes: ["Ridge tiles loose along the full length."],
    works: ["Replace ridge tiles"],
    variations: [],
    photoCount: 4,
    sor: [
      {
        code: "RF-122",
        description: "Replace ridge tiles, per m",
        quantity: "11 m",
      },
    ],
    scaffolding: [],
  },
  {
    ref: "LBS-48215",
    address: "16 Garden Way, LS7",
    status: "returned",
    returnNote:
      "Please add photographs of the gable end and measure the chimney flashing.",
    notes: ["Gable end looks cracked."],
    works: ["Repair gable end"],
    variations: [],
    photoCount: 1,
    sor: [],
    scaffolding: [],
  },
  {
    ref: "PRV-0113",
    address: "5 Beech Ave, LS8 (private)",
    status: "draft",
    notes: [],
    works: [],
    variations: [],
    photoCount: 0,
    sor: [],
    scaffolding: [],
  },
];

const STATUS_BADGES: Record<SurveyStatus, { label: string; tone: StatusTone }> =
  {
    submitted: { label: "Proposal: pending planner review", tone: "warning" },
    approved: { label: "Approved by the planner", tone: "success" },
    returned: { label: "Returned to the Ops Leader", tone: "danger" },
    draft: { label: "Draft with the Ops Leader", tone: "neutral" },
  };

const BORDER_CLASSES: Record<SurveyStatus, string> = {
  submitted: "border-l-warning",
  approved: "border-l-success",
  returned: "border-l-destructive",
  draft: "border-l-muted-foreground",
};

const SUB_HEADING_CLASSES =
  "mb-1 text-xs font-bold tracking-wider text-muted-foreground uppercase";

const SOR_COLUMNS: AppTableColumn<SurveySorLine>[] = [
  {
    key: "code",
    label: "Code",
    render: ({ code }) => <span className="font-semibold">{code}</span>,
  },
  { key: "description", label: "Description" },
  { key: "quantity", label: "Qty", align: "right" },
];

// HELPER FUNCTIONS
const countByStatus = (surveys: Survey[], status: SurveyStatus) =>
  surveys.filter((survey) => survey.status === status).length;

const matchesFilter = ({ status }: Survey, filter: SurveyFilter) =>
  filter === "all" ||
  (filter === "pending" && status === "submitted") ||
  (filter === "approved" && status === "approved") ||
  (filter === "returned" && status === "returned");

// CMP CMP CMP
const JobsPreSurveysTab = () => {
  // VARS
  const [surveys, setSurveys] = useState(INITIAL_SURVEYS);
  const [filter, setFilter] = useState<SurveyFilter>("pending");

  const pendingCount = countByStatus(surveys, "submitted");
  const approvedCount = countByStatus(surveys, "approved");
  const returnedCount = countByStatus(surveys, "returned");
  const draftCount = countByStatus(surveys, "draft");
  // Drafts are still with the Ops Leader, so they only show under All
  const reviewableCount = surveys.length - draftCount;

  const summary: StatCardItem[] = [
    {
      label: "Pending review",
      value: pendingCount,
      icon: Clock,
      description: "proposals, not final",
    },
    {
      label: "Approved",
      value: approvedCount,
      icon: Check,
      description: "now job scope and SOR",
    },
    {
      label: "Returned",
      value: returnedCount,
      icon: Undo2,
      description: "with the Ops Leader",
    },
    {
      label: "Drafts",
      value: draftCount,
      icon: FileText,
      description: "still being surveyed",
    },
  ];

  const filterOptions: { value: SurveyFilter; label: string }[] = [
    { value: "pending", label: `Pending review · ${pendingCount}` },
    { value: "approved", label: `Approved · ${approvedCount}` },
    { value: "returned", label: `Returned · ${returnedCount}` },
    { value: "all", label: `All · ${reviewableCount}` },
  ];

  const shownSurveys = surveys.filter(
    (survey) =>
      matchesFilter(survey, filter) &&
      // Drafts are not shown in the review list, they are only counted
      survey.status !== "draft",
  );

  // FUNCTIONS
  const handleStatusChange = (ref: string, status: SurveyStatus) =>
    setSurveys((current) =>
      current.map((survey) =>
        survey.ref === ref ? { ...survey, status } : survey,
      ),
    );

  const handleApprove = (ref: string) => {
    handleStatusChange(ref, "approved");
    toast.add({ type: "success", title: `${ref} approved` });
  };

  // TODO: ask what the Ops Leader needs to change and keep that note
  const handleReturn = (ref: string) => {
    handleStatusChange(ref, "returned");
    toast.add({ type: "info", title: `${ref} returned to the Ops Leader` });
  };

  // JSX JSX JSX
  return (
    <PageFlexCol>
      {/* DIVIDER Header ------------------------- */}
      <PageHeader
        pageHeading="Pre-survey review"
        pageDescription="Everything the Ops Leader sends is a proposal. Check it, amend it where needed, then approve it or return it. Only an approved survey can be used as the job's scope and SOR, and a scaffold request from a survey cannot go to the client until you approve."
      />

      <div className="flex flex-col gap-4">
        {/* DIVIDER Summary ------------------------- */}
        <CardGrid columns={4}>
          {summary.map((item) => (
            <StatCard key={item.label} {...item} />
          ))}
        </CardGrid>

        {/* DIVIDER Filter ------------------------- */}
        <div className="overflow-x-auto overflow-y-hidden">
          <SegmentedToggle
            options={filterOptions}
            value={filter}
            onChange={setFilter}
            ariaLabel="Filter surveys by status"
          />
        </div>

        {/* DIVIDER Surveys ------------------------- */}
        {shownSurveys.length === 0 && (
          <Card className="rounded-lg">
            <CardContent className="flex flex-col items-center gap-1 py-8 text-muted-foreground">
              <FileText className="size-5" />
              <b>Nothing here</b>
              <span>
                {filter === "pending"
                  ? "No proposals are waiting for review."
                  : "No surveys in this list."}
              </span>
            </CardContent>
          </Card>
        )}

        {shownSurveys.map((survey) => {
          const { ref, address, status, time, returnNote } = survey;
          const badge = STATUS_BADGES[status];

          return (
            <Card
              key={ref}
              className={cn("rounded-lg border-l-4", BORDER_CLASSES[status])}
            >
              <CardHeader>
                <CardTitle className="flex flex-wrap items-center gap-2 font-semibold">
                  <FileText className="size-4 text-primary-light" />
                  {ref} · {address}
                  <span className="ml-auto">
                    <StatusBadge label={badge.label} tone={badge.tone} />
                  </span>
                </CardTitle>
              </CardHeader>

              <CardContent className="flex flex-col gap-4">
                {status === "submitted" && (
                  <Alert variant="warning">
                    <Clock />
                    <AlertDescription>
                      <b>Proposal: pending your review.</b> Submitted at {time}.
                      None of this is final or approved. It is not used as the
                      job scope, SOR or a client request until you approve it.
                    </AlertDescription>
                  </Alert>
                )}

                {status === "approved" && (
                  <Alert>
                    <Check />
                    <AlertDescription>
                      <b>Approved at {time}.</b> The works and SOR below are now
                      the job's scope. Scaffold requests from this survey can go
                      to the client.
                    </AlertDescription>
                  </Alert>
                )}

                {status === "returned" && (
                  <Alert variant="destructive">
                    <TriangleAlert />
                    <AlertDescription>
                      <b>Returned to the Ops Leader.</b> {returnNote}
                    </AlertDescription>
                  </Alert>
                )}

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                  <div className="flex flex-col gap-4">
                    <div>
                      <p className={SUB_HEADING_CLASSES}>Survey notes</p>
                      {survey.notes.length === 0 ? (
                        <p className="text-muted-foreground">None</p>
                      ) : (
                        <ul className="flex flex-col gap-1.5">
                          {survey.notes.map((note) => (
                            <li key={note}>{note}</li>
                          ))}
                        </ul>
                      )}
                    </div>

                    <div>
                      <p className={SUB_HEADING_CLASSES}>Proposed works</p>
                      {survey.works.length === 0 ? (
                        <p className="text-muted-foreground">None</p>
                      ) : (
                        <ul className="flex flex-col gap-1.5">
                          {survey.works.map((work) => (
                            <li key={work}>{work}</li>
                          ))}
                        </ul>
                      )}
                    </div>

                    <div>
                      <p className={SUB_HEADING_CLASSES}>Proposed variations</p>
                      {survey.variations.length === 0 ? (
                        <p className="text-muted-foreground">None</p>
                      ) : (
                        <ul className="flex flex-col gap-1.5">
                          {survey.variations.map((variation) => (
                            <li key={variation}>{variation}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-col gap-4">
                    <div>
                      <p className={SUB_HEADING_CLASSES}>
                        Photographs ({survey.photoCount})
                      </p>
                      {/* TODO: show the photographs once surveys come with real images */}
                      <p className="text-muted-foreground">
                        {survey.photoCount === 0
                          ? "None"
                          : `${survey.photoCount} photographs attached`}
                      </p>
                    </div>

                    <div>
                      <p className={SUB_HEADING_CLASSES}>
                        SOR codes and quantities
                      </p>
                      {survey.sor.length === 0 ? (
                        <p className="text-muted-foreground">None</p>
                      ) : (
                        <AppTable columns={SOR_COLUMNS} data={survey.sor} />
                      )}
                    </div>

                    <div>
                      <p className={SUB_HEADING_CLASSES}>
                        Scaffolding requirements
                      </p>
                      {survey.scaffolding.length === 0 ? (
                        <p className="text-muted-foreground">None</p>
                      ) : (
                        <ul className="flex flex-col gap-1.5">
                          {survey.scaffolding.map((request) => (
                            <li key={request}>{request}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap justify-end gap-3">
                  {/* NOTE: there is no job detail page yet, so this opens the jobs list */}
                  <Button to="/planner/jobs" variant="outline">
                    Open job
                  </Button>

                  {status === "approved" && (
                    <Button to="/planner/jobs">Allocate it</Button>
                  )}

                  {status === "submitted" && (
                    <>
                      <Button
                        variant="destructive"
                        onClick={() => handleReturn(ref)}
                      >
                        Return to Ops Leader
                      </Button>
                      <Button
                        leftIcon={<Check />}
                        onClick={() => handleApprove(ref)}
                      >
                        Approve survey
                      </Button>
                    </>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </PageFlexCol>
  );
};

export default JobsPreSurveysTab;

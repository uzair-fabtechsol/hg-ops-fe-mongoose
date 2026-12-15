// IMPORTS
import {
  Check,
  Clock,
  FileText,
  Flag,
  Layers,
  Lock,
  Receipt,
  ShieldAlert,
  TriangleAlert,
  Users,
} from "lucide-react";
import { useSearchParams } from "react-router";

import AppTable from "@/components/common/AppTable";
import CardGrid from "@/components/common/CardGrid";
import EmptyState from "@/components/common/EmptyState";
import ItemsList from "@/components/common/ItemsList";
import KeyValueList from "@/components/common/KeyValueList";
import PageFlexCol from "@/components/common/PageFlexCol";
import PageHeader from "@/components/common/PageHeader";
import SectionCard from "@/components/common/SectionCard";
import StatCard from "@/components/common/StatCard";
import StatusBadge from "@/components/common/StatusBadge";
import Timeline from "@/components/common/Timeline";
import { Button } from "@/components/ui/button";
import { JOB_STAGES } from "@/dummy-data/controller/scaffoldJobs";
import { STRIKE_REVIEW } from "@/dummy-data/controller/strikeReview";
import type {
  InspectionReportStatus,
  ScaffoldInspection,
  ScaffoldJobRow,
} from "@/types/controller";
import type {
  AppTableColumn,
  ItemsListItem,
  StatCardItem,
  StatusBadgeItem,
} from "@/types/ui";
import { formatMoney } from "@/utils/format";
import { getScaffoldRecord, hasHandoverCertificate } from "@/utils/scaffold";

import ScaffoldHandover from "./ScaffoldHandover";

// TYPES
type ScaffoldRecordProps = {
  scaffold: string;
};

// CONSTANTS
// Batch that new handovers are added to
const OPEN_BATCH = "WE-23-OCT-2026";

const SCAFFOLD_JOBS_PATH = "/controller/erections?tab=scaffold-jobs";
const REPORTS_PATH = "/controller/inspections-and-safety?tab=reports-to-review";

const REPORT_BADGES: Record<InspectionReportStatus, StatusBadgeItem> = {
  review: { label: "To review", tone: "warning" },
  pass: { label: "Passed", tone: "success" },
  fail: { label: "Failed", tone: "danger" },
};

const REPORT_WORDS: Record<InspectionReportStatus, string> = {
  review: "waiting for your review",
  pass: "passed",
  fail: "failed",
};

const INSPECTION_COLUMNS: AppTableColumn<ScaffoldInspection>[] = [
  { key: "reportId", label: "Report" },
  { key: "by", label: "By" },
  { key: "time", label: "When" },
  {
    key: "status",
    label: "Result",
    render: ({ status }) => <StatusBadge {...REPORT_BADGES[status]} />,
  },
  {
    key: "hasTagPhoto",
    label: "Tag photo",
    render: ({ hasTagPhoto }) => (hasTagPhoto ? "Yes" : "–"),
  },
];

// HELPER FUNCTIONS
const getNextInspection = ({ safety }: ScaffoldJobRow) =>
  safety.kind === "pass" ? safety.nextDue : "–";

// CMP CMP CMP
const ScaffoldRecord = ({ scaffold }: ScaffoldRecordProps) => {
  // VARS
  // The handover certificate opens in place of the record
  const [searchParams, setSearchParams] = useSearchParams();
  const record = getScaffoldRecord(scaffold);

  // FUNCTIONS

  // JSX JSX JSX
  if (!record) {
    return (
      <PageFlexCol backButton>
        <EmptyState
          icon={Layers}
          title={`No scaffold ${scaffold}`}
          description="Check the reference, or pick the scaffold from the list."
          action={
            <Button to={SCAFFOLD_JOBS_PATH} variant="outline">
              All scaffold jobs
            </Button>
          }
        />
      </PageFlexCol>
    );
  }

  const { job, detail } = record;
  const strike = STRIKE_REVIEW.find((row) => row.scaffold === scaffold);
  const isHandedOver = hasHandoverCertificate(job);
  const isDoNotUse = job.safety.kind === "do-not-use";
  const stageLabel =
    JOB_STAGES.find(({ value }) => value === job.stage)?.label ?? job.stage;

  if (searchParams.get("view") === "handover") {
    return (
      <ScaffoldHandover
        job={job}
        detail={detail}
        onBack={() => setSearchParams({})}
      />
    );
  }

  let batchNote = "not in a batch yet";
  if (detail.billedIn) batchNote = "invoiced";
  else if (isHandedOver) batchNote = "in the open billing batch";

  let valueNote = "billable once handed over";
  if (detail.billedIn) valueNote = `billed in ${detail.billedIn}`;
  else if (isHandedOver) valueNote = "in the open billing batch";

  const summary: StatCardItem[] = [
    {
      label: "Approved value",
      value: detail.value === null ? "Not set" : formatMoney(detail.value),
      icon: Receipt,
      description: valueNote,
    },
    {
      label: "Gang",
      value: job.gang,
      icon: Users,
      description: job.member,
    },
    {
      label: "Next inspection",
      value: getNextInspection(job),
      icon: Clock,
      description: detail.lastInspection
        ? `7 days from ${detail.lastInspection}`
        : "after handover",
    },
    {
      label: "Billing batch",
      value: detail.billedIn ?? OPEN_BATCH,
      icon: Receipt,
      description: batchNote,
    },
  ];

  const documents: ItemsListItem[] = [
    ...(isHandedOver
      ? [
          {
            title: "Handover certificate",
            description: `${detail.handedOverOn ? `Handed over ${detail.handedOverOn} · ` : ""}HG Scaffolding certificate PDF and official NASC sheet`,
            icon: FileText,
            tone: "info",
            action: { label: "View", to: "?view=handover" },
          } satisfies ItemsListItem,
        ]
      : []),
    ...detail.inspections.map((report): ItemsListItem => ({
      title: `Inspection report ${report.reportId}${report.isHandover ? " (handover)" : ""}`,
      description: [
        report.by,
        report.time,
        REPORT_WORDS[report.status],
        report.findings,
        report.hasTagPhoto ? "dated tag photo on file" : undefined,
      ]
        .filter(Boolean)
        .join(" · "),
      icon: Check,
      tone: report.status === "fail" ? "danger" : "info",
      action: { label: "Open", to: REPORTS_PATH },
    })),
    ...(strike
      ? [
          {
            title: "Strike request",
            description: `${strike.roofingJob} complete · placed ${strike.placed}${["authorised", "struck"].includes(strike.status) ? " · authorised" : ""}`,
            icon: Flag,
            tone: "warning",
            action: {
              label: "Open",
              to: `/controller/scaffolds/${scaffold}/strike`,
            },
          } satisfies ItemsListItem,
        ]
      : []),
    ...(detail.billedIn
      ? [
          {
            title: "Billing record",
            description: `Billed in ${detail.billedIn} (${formatMoney(detail.value ?? 0)})`,
            icon: Receipt,
            tone: "info",
            action: { label: "Open", to: "/controller/weekly-billing" },
          } satisfies ItemsListItem,
        ]
      : []),
  ];

  const flags: ItemsListItem[] = [
    {
      title: "Do Not Use",
      description: isDoNotUse
        ? (detail.doNotUseReason ?? "Set after a failed inspection")
        : "Not set",
      icon: isDoNotUse ? TriangleAlert : Check,
      tone: isDoNotUse ? "danger" : "neutral",
    },
    {
      title: "Strike holds",
      description: detail.holds.join("; ") || "None recorded.",
      icon: Lock,
      tone: "warning",
    },
    {
      title: "Billing",
      description: detail.billedIn
        ? `Billed in ${detail.billedIn}`
        : isHandedOver
          ? `Included in ${OPEN_BATCH}`
          : "Not billable yet",
      icon: Receipt,
      tone: "info",
    },
  ];

  const requestDetails = [
    { label: "Reference", value: job.source ?? "Standalone" },
    { label: "Type", value: detail.type },
    { label: "Roofing job", value: job.source ?? "–" },
    { label: "Priority", value: detail.priority },
    { label: "Client", value: detail.client },
    { label: "Status", value: stageLabel },
    ...(detail.requestRef
      ? [{ label: "Planner request", value: detail.requestRef }]
      : []),
  ];

  return (
    <PageFlexCol backButton>
      {/* DIVIDER Header ------------------------- */}
      <PageHeader
        pageHeading={`${scaffold} · ${job.site}`}
        pageDescription={`${job.source ? `Roofing job ${job.source}` : "Standalone job"}${detail.client === "–" ? "" : ` · ${detail.client}`}`}
        pageHeaderRightSection={
          <div className="flex flex-wrap items-center justify-end gap-2">
            <StatusBadge
              label={isDoNotUse ? "Do Not Use" : stageLabel}
              tone={isDoNotUse ? "danger" : "success"}
            />
            <Button
              to={`/controller/scaffolds/${scaffold}/inspection`}
              variant="outline"
              leftIcon={<Check />}
            >
              Extra inspection
            </Button>
            <Button
              to="/controller/inspections-and-safety?tab=do-not-use"
              variant="destructive"
              leftIcon={<ShieldAlert />}
            >
              Set Do Not Use
            </Button>
          </div>
        }
      />

      <div className="flex flex-col gap-4">
        {/* DIVIDER Summary ------------------------- */}
        <CardGrid columns={4}>
          {summary.map((item) => (
            <StatCard key={item.label} {...item} />
          ))}
        </CardGrid>

        <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[3fr_2fr]">
          <div className="flex flex-col gap-4">
            {/* DIVIDER Request ------------------------- */}
            <SectionCard title="Request" icon={FileText}>
              <KeyValueList items={requestDetails} />
            </SectionCard>

            {/* DIVIDER Supporting documents ------------------------- */}
            <SectionCard
              title="Supporting documents"
              icon={ShieldAlert}
              action={
                <span className="text-muted-foreground">
                  {documents.length} on file
                </span>
              }
            >
              {documents.length > 0 ? (
                <ItemsList items={documents} />
              ) : (
                <p className="text-muted-foreground">
                  No documents yet. The handover certificate and inspection
                  reports appear as they are completed.
                </p>
              )}
            </SectionCard>

            {/* DIVIDER Inspections ------------------------- */}
            <SectionCard
              title="Inspections"
              icon={Check}
              action={
                <Button
                  to="/controller/inspections-and-safety?tab=inspection-register"
                  variant="link"
                >
                  Register
                </Button>
              }
            >
              <div className="flex flex-col gap-3">
                {detail.inspections.length > 0 ? (
                  <AppTable
                    columns={INSPECTION_COLUMNS}
                    data={detail.inspections}
                  />
                ) : (
                  <p className="text-muted-foreground">
                    No inspections recorded yet.
                  </p>
                )}
                <p className="text-muted-foreground">
                  Next inspection due {getNextInspection(job)}.
                </p>
              </div>
            </SectionCard>
          </div>

          <div className="flex flex-col gap-4">
            {/* DIVIDER Flags ------------------------- */}
            <SectionCard title="Flags" icon={Flag}>
              <ItemsList items={flags} />
            </SectionCard>

            {/* DIVIDER History ------------------------- */}
            <SectionCard title="History" icon={Clock}>
              {detail.history.length > 0 ? (
                <Timeline items={detail.history} />
              ) : (
                <p className="text-muted-foreground">No history yet</p>
              )}
            </SectionCard>
          </div>
        </div>

        <p className="text-muted-foreground">Sample data for design review.</p>
      </div>
    </PageFlexCol>
  );
};

export default ScaffoldRecord;

// IMPORTS
import { Clock, FileText, Lock, Timer, TriangleAlert } from "lucide-react";
import { useState } from "react";

import AppTable from "@/components/common/AppTable";
import CardGrid from "@/components/common/CardGrid";
import PageFlexCol from "@/components/common/PageFlexCol";
import PageHeader from "@/components/common/PageHeader";
import SectionCard from "@/components/common/SectionCard";
import SegmentedToggle from "@/components/common/SegmentedToggle";
import StatCard from "@/components/common/StatCard";
import StatusBadge from "@/components/common/StatusBadge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { TIMESHEETS } from "@/dummy-data/planner/timesheets";
import type { SheetStatus, Timesheet } from "@/types/planner";
import type { AppTableColumn, StatCardItem } from "@/types/ui";
import { formatExactMoney } from "@/utils/format";

import AuditedCorrection from "./AuditedCorrection";
import CisSummary from "./CisSummary";
import TimesheetDetail from "./TimesheetDetail";
import UnallocatedOverhead from "./UnallocatedOverhead";

// TYPES
// The page shows the list, or one of the other screens in its place
type TimesheetsView =
  "list" | "detail" | "correction" | "cis-summary" | "unallocated-overhead";

type SheetFilter = "all" | SheetStatus;

// CONSTANTS
const FILTER_OPTIONS: { value: SheetFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "pending", label: "To approve" },
  { value: "issue", label: "Needs attention" },
  { value: "locked", label: "Approved" },
];

// HELPER FUNCTIONS
const getColumns = (
  onOpen: (sheet: Timesheet) => void,
  onCorrect: (sheet: Timesheet) => void,
): AppTableColumn<Timesheet>[] => [
  {
    key: "name",
    label: "Operative",
    render: ({ name, role }) => (
      <div className="flex flex-col">
        <span className="font-semibold">{name}</span>
        <span className="text-muted-foreground">{role}</span>
      </div>
    ),
  },
  { key: "gang", label: "Gang" },
  {
    key: "paidHours",
    label: "Paid hours",
    align: "right",
    render: ({ paidHours }) => paidHours.toFixed(1),
  },
  {
    key: "rate",
    label: "Rate",
    align: "right",
    render: ({ rate }) =>
      rate === null ? (
        <span className="text-muted-foreground">not set</span>
      ) : (
        formatExactMoney(rate)
      ),
  },
  {
    key: "gross",
    label: "Gross",
    align: "right",
    render: ({ paidHours, rate }) =>
      rate === null ? (
        <span className="text-muted-foreground">–</span>
      ) : (
        formatExactMoney(paidHours * rate)
      ),
  },
  {
    key: "status",
    label: "Status",
    render: ({ status, issue }) => {
      if (status === "locked") {
        return <StatusBadge label="Approved · locked" tone="success" />;
      }

      if (status === "issue") {
        return <StatusBadge label={issue ?? "Needs attention"} tone="danger" />;
      }

      return <StatusBadge label="To approve" tone="warning" />;
    },
  },
  {
    key: "action",
    label: "",
    render: (sheet) =>
      sheet.status === "locked" ? (
        <Button variant="outline" onClick={() => onCorrect(sheet)}>
          Correct
        </Button>
      ) : (
        <Button variant="outline" onClick={() => onOpen(sheet)}>
          Review
        </Button>
      ),
  },
];

const countByStatus = (status: SheetStatus) =>
  TIMESHEETS.filter((sheet) => sheet.status === status).length;

// CMP CMP CMP
const Timesheets = () => {
  // VARS
  const [view, setView] = useState<TimesheetsView>("list");
  const [filter, setFilter] = useState<SheetFilter>("all");
  // Operative whose timesheet or correction is open
  const [selectedName, setSelectedName] = useState(TIMESHEETS[0].name);

  const selectedSheet =
    TIMESHEETS.find(({ name }) => name === selectedName) ?? TIMESHEETS[0];

  const shownSheets = TIMESHEETS.filter(
    ({ status }) => filter === "all" || status === filter,
  );

  // Sheets with a problem still wait for approval, so they count here too
  const toApproveCount = countByStatus("pending") + countByStatus("issue");
  const totalPaidHours = TIMESHEETS.reduce(
    (total, { paidHours }) => total + paidHours,
    0,
  );

  const summary: StatCardItem[] = [
    {
      label: "To approve",
      value: toApproveCount,
      icon: Clock,
      description: `of ${TIMESHEETS.length} sheets`,
    },
    {
      label: "Approved & locked",
      value: countByStatus("locked"),
      icon: Lock,
      description: "changes only by audited correction",
    },
    {
      label: "Total paid hours",
      value: totalPaidHours.toFixed(1),
      icon: Timer,
      description: "after 30 min unpaid lunch per day",
    },
    {
      label: "Needs attention",
      value: countByStatus("issue"),
      icon: TriangleAlert,
      description: "missing clock-out or rate",
    },
  ];

  // FUNCTIONS
  const handleOpenSheet = ({ name }: Timesheet) => {
    setSelectedName(name);
    setView("detail");
  };

  const handleOpenCorrection = ({ name }: Timesheet) => {
    setSelectedName(name);
    setView("correction");
  };

  // JSX JSX JSX
  if (view === "detail") {
    return (
      <TimesheetDetail
        key={selectedSheet.name}
        sheet={selectedSheet}
        onBack={() => setView("list")}
        onCorrect={() => setView("correction")}
      />
    );
  }

  if (view === "correction") {
    return (
      <AuditedCorrection
        initialOperative={selectedSheet.name}
        onBack={() => setView("list")}
      />
    );
  }

  if (view === "cis-summary")
    return <CisSummary onBack={() => setView("list")} />;

  if (view === "unallocated-overhead") {
    return <UnallocatedOverhead onBack={() => setView("list")} />;
  }

  return (
    <PageFlexCol>
      {/* DIVIDER Header ------------------------- */}
      <PageHeader
        pageHeading="Timesheets to approve"
        pageDescription="Week Mon 12 – Sun 18 Oct 2026 · approval day Friday 23 Oct. Any of the three planners can approve."
        pageHeaderRightSection={
          <div className="flex flex-wrap items-center justify-end gap-3">
            <Button
              variant="outline"
              leftIcon={<FileText />}
              onClick={() => setView("cis-summary")}
            >
              CIS summary
            </Button>
            <Button
              variant="outline"
              leftIcon={<Clock />}
              onClick={() => setView("unallocated-overhead")}
            >
              Unallocated overhead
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

        {/* DIVIDER Filter ------------------------- */}
        <div className="overflow-x-auto overflow-y-hidden">
          <SegmentedToggle
            options={FILTER_OPTIONS}
            value={filter}
            onChange={setFilter}
            ariaLabel="Filter timesheets by status"
          />
        </div>

        {/* DIVIDER Clock data from the tablets ------------------------- */}
        <SectionCard
          title="Clock data from the tablets"
          icon={Clock}
          action={
            <span className="text-muted-foreground">
              today, Tue 20 Oct. Feeds this week's timesheets
            </span>
          }
        >
          <div className="flex flex-col gap-3">
            {/* TODO: show each operative's clock in, clock out and job time once tablet data is available */}
            <p className="text-muted-foreground">
              No clock activity yet today. It appears here as operatives clock
              in on their tablets.
            </p>
            <p className="text-muted-foreground">
              Job time is stamped when each job is closed on the tablet. Time
              not on a job is shown as other time. A missing clock-out is
              flagged here before approval.
            </p>
          </div>
        </SectionCard>

        {/* DIVIDER Timesheets ------------------------- */}
        <Card className="rounded-lg">
          <CardContent>
            <AppTable
              columns={getColumns(handleOpenSheet, handleOpenCorrection)}
              data={shownSheets}
            />
          </CardContent>
        </Card>

        <p className="text-muted-foreground">
          Pay rates are visible to authorised office roles only. Approving locks
          a sheet; afterwards the only change is an audited correction.
        </p>
        <p className="text-muted-foreground">
          Sample data for design review only.
        </p>
      </div>
    </PageFlexCol>
  );
};

export default Timesheets;

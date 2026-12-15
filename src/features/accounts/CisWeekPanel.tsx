// IMPORTS
import {
  ArrowRight,
  Check,
  Lock,
  PoundSterling,
  TriangleAlert,
  Users,
} from "lucide-react";

import AppTable from "@/components/common/AppTable";
import CardGrid from "@/components/common/CardGrid";
import SectionCard from "@/components/common/SectionCard";
import StatCard from "@/components/common/StatCard";
import StatusBadge from "@/components/common/StatusBadge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import type { CisRow, CisStatus, CisWeek } from "@/types/accounts";
import type { AppTableColumn, StatusTone } from "@/types/ui";
import { formatExactMoney } from "@/utils/format";

// TYPES
type CisWeekPanelProps = {
  week: CisWeek;
  // Names of the operatives whose CIS was applied for this week
  appliedNames: Set<string>;
  // A name applies CIS to that operative, null applies it to all verified ones
  onApply: (name: string | null) => void;
};

// CONSTANTS
const STATUS_TONES: Record<CisStatus, StatusTone> = {
  Verified: "success",
  Unverified: "danger",
  "Gross status": "neutral",
};

// HELPER FUNCTIONS
const getDeduction = ({ gross, rate }: CisRow) => (gross * rate) / 100;

// Whole amounts show without pence, for example £1,200
const formatTrimmedMoney = (value: number) =>
  formatExactMoney(value).replace(/\.00$/, "");

// One week of CIS deductions: banner, summary cards and the timesheets table
// CMP CMP CMP
const CisWeekPanel = ({ week, appliedNames, onApply }: CisWeekPanelProps) => {
  // VARS
  const gross = week.rows.reduce((sum, { gross: pay }) => sum + pay, 0);
  const deductions = week.rows
    .filter(({ name }) => appliedNames.has(name))
    .reduce((sum, row) => sum + getDeduction(row), 0);
  const verified = week.rows.filter(
    ({ status }) => status === "Verified",
  ).length;

  const columns: AppTableColumn<CisRow>[] = [
    {
      key: "name",
      label: "Operative",
      render: ({ name }) => <span className="font-semibold">{name}</span>,
    },
    { key: "gang", label: "Gang" },
    { key: "hours", label: "Hours", align: "right" },
    {
      key: "gross",
      label: "Gross",
      align: "right",
      render: (row) => formatExactMoney(row.gross),
    },
    {
      key: "status",
      label: "CIS status",
      render: ({ status }) => (
        <StatusBadge label={status} tone={STATUS_TONES[status]} />
      ),
    },
    {
      key: "rate",
      label: "Rate",
      align: "right",
      render: ({ rate }) => `${rate}%`,
    },
    {
      key: "deduction",
      label: "Deduction",
      align: "right",
      render: (row) =>
        appliedNames.has(row.name) ? (
          formatExactMoney(getDeduction(row))
        ) : (
          <span className="text-muted-foreground">Not applied</span>
        ),
    },
    {
      key: "net",
      label: "Net",
      align: "right",
      render: (row) =>
        appliedNames.has(row.name) ? (
          formatExactMoney(row.gross - getDeduction(row))
        ) : (
          <span className="text-muted-foreground">–</span>
        ),
    },
    {
      key: "action",
      label: "",
      align: "right",
      render: (row) =>
        appliedNames.has(row.name) ? (
          <StatusBadge label="Applied" tone="success" />
        ) : (
          <Button variant="outline" onClick={() => onApply(row.name)}>
            Apply
          </Button>
        ),
    },
  ];

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <div className="flex flex-col gap-4">
      <Alert variant="info">
        <Lock />
        <AlertDescription>
          {week.isLocked ? (
            <>
              <b>Timesheets are locked.</b> Hours and rates cannot be changed
              here.
            </>
          ) : (
            <>
              <b>This week so far.</b> Only operatives whose timesheet the
              planner has approved appear. Approve hours on the planner
              Timesheets page.
            </>
          )}
        </AlertDescription>
      </Alert>

      <CardGrid columns={4}>
        <StatCard
          label="Gross pay"
          value={formatTrimmedMoney(gross)}
          icon={PoundSterling}
          description={`${week.rows.length} operatives`}
        />
        <StatCard
          label="CIS deductions"
          value={formatTrimmedMoney(deductions)}
          icon={Check}
          description="applied to selected lines"
        />
        <StatCard
          label="Verified"
          value={`${verified} / ${week.rows.length}`}
          icon={Users}
          description="UTR checked"
        />
        <StatCard
          label="Needs attention"
          value={week.rows.length - verified}
          icon={TriangleAlert}
          description="unverified or gross status"
        />
      </CardGrid>

      <SectionCard
        title="Weekly timesheets"
        icon={PoundSterling}
        action={
          <Button
            leftIcon={<Check />}
            disabled={week.rows.length === 0}
            onClick={() => onApply(null)}
          >
            Apply CIS to all verified
          </Button>
        }
      >
        <AppTable columns={columns} data={week.rows} />
      </SectionCard>

      <p className="text-muted-foreground">
        Hours come from the planner-approved timesheets and rates from
        Administrator, so a change there shows here. Wrong hours? Raise it with
        a planner. See also the planner CIS summary.
      </p>

      <div>
        <Button to="?tab=pay-workers" rightIcon={<ArrowRight />}>
          Go to payment list
        </Button>
      </div>
    </div>
  );
};

export default CisWeekPanel;

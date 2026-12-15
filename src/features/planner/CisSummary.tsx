// IMPORTS
import {
  CircleCheck,
  Clock,
  FileText,
  Mail,
  PoundSterling,
  Shield,
} from "lucide-react";

import BackButton from "@/components/common/BackButton";
import AppTable from "@/components/common/AppTable";
import CardGrid from "@/components/common/CardGrid";
import PageFlexCol from "@/components/common/PageFlexCol";
import PageHeader from "@/components/common/PageHeader";
import SectionCard from "@/components/common/SectionCard";
import StatCard from "@/components/common/StatCard";
import StatusBadge from "@/components/common/StatusBadge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { TIMESHEETS } from "@/dummy-data/planner/timesheets";
import type { Timesheet } from "@/types/planner";
import type { AppTableColumn, StatCardItem } from "@/types/ui";
import { formatExactMoney, formatMoney } from "@/utils/format";

// TYPES
type CisSummaryProps = {
  onBack: () => void;
};

// CONSTANTS
// Only approved sheets count here
const APPROVED_SHEETS = TIMESHEETS.filter(({ status }) => status === "locked");

const COLUMNS: AppTableColumn<Timesheet>[] = [
  {
    key: "name",
    label: "Operative",
    render: ({ name, gang }) => (
      <div className="flex flex-col">
        <span className="font-semibold">{name}</span>
        <span className="text-muted-foreground">{gang}</span>
      </div>
    ),
  },
  {
    key: "cis",
    label: "UTR / CIS status",
    // TODO: show each operative's real CIS status and deduction rate
    render: () => <StatusBadge label="Verified · 20%" tone="success" />,
  },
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
    render: ({ rate }) => (rate === null ? "–" : formatExactMoney(rate)),
  },
  {
    key: "gross",
    label: "Gross labour",
    align: "right",
    render: ({ paidHours, rate }) =>
      rate === null ? "–" : formatExactMoney(paidHours * rate),
  },
  {
    key: "handOver",
    label: "Hand-over to Accounts",
    render: () => <StatusBadge label="Awaiting Accounts" tone="warning" />,
  },
];

// HELPER FUNCTIONS
const getGross = ({ paidHours, rate }: Timesheet) =>
  rate === null ? 0 : paidHours * rate;

// CMP CMP CMP
const CisSummary = ({ onBack }: CisSummaryProps) => {
  // VARS
  const totalGross = APPROVED_SHEETS.reduce(
    (total, sheet) => total + getGross(sheet),
    0,
  );
  const totalHours = APPROVED_SHEETS.reduce(
    (total, { paidHours }) => total + paidHours,
    0,
  );
  const stillToApprove = TIMESHEETS.length - APPROVED_SHEETS.length;

  const summary: StatCardItem[] = [
    {
      label: "Gross labour",
      value: formatMoney(totalGross),
      icon: PoundSterling,
      description: `${APPROVED_SHEETS.length} approved sheets`,
    },
    {
      label: "Sheets approved",
      value: `${APPROVED_SHEETS.length} / ${TIMESHEETS.length}`,
      icon: CircleCheck,
      description: `${stillToApprove} still to approve`,
    },
    {
      label: "Paid hours",
      value: totalHours.toFixed(1),
      icon: Clock,
      description: "approved sheets",
    },
    {
      label: "CIS status checks",
      // TODO: count the real verified checks once CIS status is recorded
      value: `${APPROVED_SHEETS.length} / ${APPROVED_SHEETS.length}`,
      icon: Shield,
      description: "verified",
    },
  ];

  // FUNCTIONS
  // TODO: hand the summary over to Accounts once there is somewhere to send it
  const handleSend = () =>
    toast.add({ type: "success", title: "Summary sent to Accounts" });

  // JSX JSX JSX
  return (
    <PageFlexCol>
      <BackButton onBack={onBack} />

      {/* DIVIDER Header ------------------------- */}
      <PageHeader
        pageHeading="CIS summary"
        pageDescription="Week Mon 12 – Sun 18 Oct 2026 · approved sheets only"
        pageHeaderRightSection={
          <Button variant="outline" leftIcon={<Mail />} onClick={handleSend}>
            Send to Accounts
          </Button>
        }
      />

      <div className="flex flex-col gap-4">
        <Alert>
          <Shield />
          <AlertDescription>
            <b>Accounts applies CIS deductions and pays outside HG-Ops.</b>{" "}
            These figures are shown for checking only. HG-Ops does not calculate
            net pay or make payments.
          </AlertDescription>
        </Alert>

        {/* DIVIDER Summary ------------------------- */}
        <CardGrid columns={4}>
          {summary.map((item) => (
            <StatCard key={item.label} {...item} />
          ))}
        </CardGrid>

        {/* DIVIDER Figures per timesheet ------------------------- */}
        <SectionCard title="Figures per timesheet" icon={FileText}>
          <div className="flex flex-col gap-3">
            <AppTable columns={COLUMNS} data={APPROVED_SHEETS} />
            <div className="flex items-center justify-end gap-6 border-t pt-3">
              <span className="font-semibold">Total gross labour</span>
              <span className="text-lg font-bold">
                {formatExactMoney(totalGross)}
              </span>
            </div>
          </div>
        </SectionCard>

        <p className="text-muted-foreground">
          Locked sheets cannot be edited. A later change goes through an{" "}
          <b>audited correction</b> and Accounts is told.
        </p>
        <p className="text-muted-foreground">
          Sample data for design review only.
        </p>
      </div>
    </PageFlexCol>
  );
};

export default CisSummary;

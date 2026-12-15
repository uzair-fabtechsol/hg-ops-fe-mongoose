// IMPORTS
import { ArrowLeft, Check, TriangleAlert, Users } from "lucide-react";

import AppTable from "@/components/common/AppTable";
import CardGrid from "@/components/common/CardGrid";
import SectionCard from "@/components/common/SectionCard";
import StatCard from "@/components/common/StatCard";
import StatusBadge from "@/components/common/StatusBadge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import type { PayRow } from "@/types/accounts";
import type { AppTableColumn } from "@/types/ui";
import { formatExactMoney } from "@/utils/format";

// TYPES
type PayWorkersWeekPanelProps = {
  rows: PayRow[];
  // Names of the people marked as paid for this week
  paidNames: Set<string>;
  onTogglePaid: (name: string, isPaid: boolean) => void;
};

// HELPER FUNCTIONS
// Rows without CIS applied are greyed out
const dim = (row: PayRow, content: React.ReactNode) =>
  row.isCisApplied ? content : <span className="opacity-55">{content}</span>;

const formatOrDash = (row: PayRow, value: number) =>
  row.isCisApplied ? formatExactMoney(value) : "–";

// One week of the payment list: notices, summary cards and the payees table
// CMP CMP CMP
const PayWorkersWeekPanel = ({
  rows,
  paidNames,
  onTogglePaid,
}: PayWorkersWeekPanelProps) => {
  // VARS
  const payable = rows.filter(({ isCisApplied }) => isCisApplied);
  const missingCount = rows.length - payable.length;
  const total = payable.reduce((sum, { net }) => sum + net, 0);
  const paidCount = payable.filter(({ name }) => paidNames.has(name)).length;

  const columns: AppTableColumn<PayRow>[] = [
    {
      key: "paid",
      label: "",
      render: (row) => (
        <Checkbox
          aria-label={`Mark ${row.name} as paid`}
          checked={paidNames.has(row.name)}
          disabled={!row.isCisApplied}
          onCheckedChange={(checked) => onTogglePaid(row.name, checked)}
        />
      ),
    },
    {
      key: "name",
      label: "Name",
      render: (row) =>
        dim(row, <span className="font-semibold">{row.name}</span>),
    },
    { key: "gang", label: "Gang", render: (row) => dim(row, row.gang) },
    {
      key: "method",
      label: "Method",
      render: (row) => dim(row, "Bank transfer (external)"),
    },
    {
      key: "gross",
      label: "Gross",
      align: "right",
      render: (row) => dim(row, formatExactMoney(row.gross)),
    },
    {
      key: "cis",
      label: "CIS",
      align: "right",
      render: (row) => dim(row, formatOrDash(row, row.cis)),
    },
    {
      key: "net",
      label: "Net to pay",
      align: "right",
      render: (row) => dim(row, formatOrDash(row, row.net)),
    },
    {
      key: "status",
      label: "Status",
      render: (row) => {
        if (!row.isCisApplied) {
          return <StatusBadge label="CIS not applied" tone="neutral" />;
        }

        return paidNames.has(row.name) ? (
          <StatusBadge label="Paid (external)" tone="success" />
        ) : (
          <StatusBadge label="To pay" tone="warning" />
        );
      },
    },
  ];

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <div className="flex flex-col gap-4">
      <Alert>
        <TriangleAlert />
        <AlertDescription>
          <b>HG-Ops does not make payments.</b> Use this list in your bank or
          payroll tool, then tick each person as paid for your own record.
        </AlertDescription>
      </Alert>

      {missingCount > 0 && (
        <Alert variant="warning">
          <TriangleAlert />
          <AlertDescription>
            <b>
              CIS not applied for {missingCount}{" "}
              {missingCount === 1 ? "person" : "people"}.
            </b>{" "}
            They are left off the payable total until deductions are applied on{" "}
            <Button
              to="?tab=timesheet-tax"
              variant="link"
              className="h-auto p-0 text-sm"
            >
              CIS deductions
            </Button>
            .
          </AlertDescription>
        </Alert>
      )}

      <CardGrid columns={3}>
        <StatCard
          label="Total to pay"
          value={formatExactMoney(total).replace(/\.00$/, "")}
          icon={Check}
          description="net after CIS deductions"
        />
        <StatCard
          label="People"
          value={payable.length}
          icon={Users}
          description="approved, CIS applied"
        />
        <StatCard
          label="Marked paid"
          value={`${paidCount} / ${payable.length}`}
          icon={Check}
          description="tracked for reference only"
        />
      </CardGrid>

      <SectionCard title="Payees" icon={Users}>
        <div className="flex flex-col gap-3">
          <AppTable columns={columns} data={rows} />

          <div className="flex items-center justify-end gap-6 border-t pt-3">
            <span className="font-bold">Total</span>
            <span className="text-lg font-bold">{formatExactMoney(total)}</span>
          </div>
        </div>
      </SectionCard>

      <div>
        <Button
          to="?tab=timesheet-tax"
          variant="outline"
          leftIcon={<ArrowLeft />}
        >
          CIS deductions
        </Button>
      </div>
    </div>
  );
};

export default PayWorkersWeekPanel;

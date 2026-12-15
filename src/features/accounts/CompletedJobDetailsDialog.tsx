// IMPORTS
import AppDialog from "@/components/common/AppDialog";
import AppTable from "@/components/common/AppTable";
import KeyValueList from "@/components/common/KeyValueList";
import Timeline from "@/components/common/Timeline";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import type { CompletedJob, SorLine } from "@/types/accounts";
import type { AppTableColumn, StatusTone } from "@/types/ui";
import { getNet, getTimesheetCheck } from "@/utils/accounts";
import { formatExactMoney } from "@/utils/format";

// TYPES
type CompletedJobDetailsDialogProps = {
  // The job to show, or undefined when the dialog is closed
  job: CompletedJob | undefined;
  onClose: () => void;
};

// A row of the timesheet table
type TimesheetRow = { operative: string; hours: number; isBold?: boolean };

// CONSTANTS
const ALERT_VARIANTS = {
  success: "success",
  warning: "warning",
  danger: "destructive",
  neutral: "default",
} as const satisfies Record<StatusTone, string>;

const SOR_COLUMNS: AppTableColumn<SorLine>[] = [
  { key: "code", label: "Code" },
  { key: "description", label: "Description" },
  {
    key: "quantity",
    label: "Qty",
    align: "right",
    render: ({ quantity, unit }) => `${quantity} ${unit}`,
  },
  {
    key: "amount",
    label: "Amount",
    align: "right",
    render: ({ amount }) => formatExactMoney(amount),
  },
];

const TIMESHEET_COLUMNS: AppTableColumn<TimesheetRow>[] = [
  {
    key: "operative",
    label: "Operative",
    render: ({ operative, isBold }) =>
      isBold ? <b>{operative}</b> : operative,
  },
  {
    key: "hours",
    label: "Hours on this job",
    align: "right",
    render: ({ hours, isBold }) => (isBold ? <b>{hours} h</b> : `${hours} h`),
  },
];

// CMP CMP CMP
const CompletedJobDetailsDialog = ({
  job,
  onClose,
}: CompletedJobDetailsDialogProps) => {
  // VARS
  const timesheetCheck = job && getTimesheetCheck(job);
  const timesheetRows: TimesheetRow[] = job
    ? [
        ...job.crew,
        {
          operative: "Timesheet total",
          hours: job.timesheetHours,
          isBold: true,
        },
        { operative: "Recorded on job visits", hours: job.visitHours },
      ]
    : [];

  // FUNCTIONS

  if (!job || !timesheetCheck) return null;

  // JSX JSX JSX
  return (
    <AppDialog
      open
      onClose={onClose}
      variant="info"
      size="xl"
      title={
        <>
          {job.id} · {job.address}
        </>
      }
      footer={
        <Button to="/accounts/pay-and-tax" variant="outline">
          Open timesheets
        </Button>
      }
    >
      <KeyValueList
        items={[
          { label: "Client", value: job.client },
          { label: "Type", value: job.kind },
          {
            label: "Completed",
            value: `${job.completed} 2026, verified by the planner`,
          },
          {
            label: "Value excl. VAT",
            value: formatExactMoney(getNet(job)),
          },
        ]}
      />

      <div className="flex flex-col gap-2">
        <h3 className="font-semibold">Approved SOR lines</h3>
        <AppTable columns={SOR_COLUMNS} data={job.sor} />
      </div>

      <div className="flex flex-col gap-2">
        <h3 className="font-semibold">Linked timesheet</h3>
        <AppTable columns={TIMESHEET_COLUMNS} data={timesheetRows} />
        <Alert variant={ALERT_VARIANTS[timesheetCheck.tone]}>
          <AlertDescription>{timesheetCheck.text}</AlertDescription>
        </Alert>
      </div>

      <div className="flex flex-col gap-2">
        <h3 className="font-semibold">History</h3>
        <Timeline
          items={[...job.history]
            .reverse()
            .map((entry) => ({ title: entry, description: "" }))}
        />
      </div>
    </AppDialog>
  );
};

export default CompletedJobDetailsDialog;

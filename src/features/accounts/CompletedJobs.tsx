// IMPORTS
import {
  Check,
  Clock,
  Download,
  Flag,
  Lock,
  PoundSterling,
  Receipt,
  RotateCcw,
  Upload,
} from "lucide-react";
import { useState } from "react";

import AppTable from "@/components/common/AppTable";
import CardGrid from "@/components/common/CardGrid";
import LinkCard from "@/components/common/LinkCard";
import PageFlexCol from "@/components/common/PageFlexCol";
import PageHeader from "@/components/common/PageHeader";
import SectionCard from "@/components/common/SectionCard";
import SegmentedToggle from "@/components/common/SegmentedToggle";
import StatCard from "@/components/common/StatCard";
import StatusBadge from "@/components/common/StatusBadge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import type {
  CompletedJob,
  Invoice,
  InvoiceView,
  JobStatus,
  ReturnValues,
} from "@/types/accounts";
import type { AppTableColumn, StatusBadgeItem } from "@/types/ui";
import { canInvoice, getNet, getTimesheetCheck } from "@/utils/accounts";
import { formatExactMoney, formatMoney } from "@/utils/format";

import CompletedJobDetailsDialog from "./CompletedJobDetailsDialog";
import InvoiceDialog from "./InvoiceDialog";
import MarkPaidDialog from "./MarkPaidDialog";
import ReturnToPlannerDialog from "./ReturnToPlannerDialog";

// TYPES
type JobFilter = "all" | JobStatus;

// CONSTANTS
const VAT_RATE = 0.2;

const FIRST_INVOICE_NUMBER = 1013;

const STATUS_BADGES: Record<JobStatus, StatusBadgeItem> = {
  ready: { label: "Ready to invoice", tone: "warning" },
  invoiced: { label: "Invoiced, awaiting payment", tone: "neutral" },
  paid: { label: "Paid / completed", tone: "success" },
  returned: { label: "With the planner", tone: "danger" },
};

const INITIAL_JOBS: CompletedJob[] = [
  {
    id: "LBS-48195",
    address: "31 Oak St, Leeds LS9",
    client: "Aire Housing",
    kind: "Contract (Connect)",
    completed: "19 Oct",
    visitHours: 6,
    timesheetHours: 6,
    isTimesheetApproved: false,
    crew: [
      { operative: "C. Hall", hours: 3 },
      { operative: "D. Reid", hours: 3 },
    ],
    sor: [
      {
        code: "RF-2201",
        description: "Edge protection and repairs",
        quantity: 1,
        unit: "item",
        amount: 980,
      },
    ],
    status: "ready",
    history: ["Verified by the planner, ready for invoicing"],
  },
  {
    id: "PRV-0112",
    address: "41 Oak Ave, Leeds LS8",
    client: "Mrs A. Thompson",
    kind: "Private job",
    completed: "19 Oct",
    visitHours: 10,
    timesheetHours: 10,
    isTimesheetApproved: true,
    crew: [
      { operative: "S. Khan", hours: 5 },
      { operative: "T. Ali", hours: 5 },
    ],
    sor: [
      {
        code: "PR-0001",
        description: "Flat roof repair",
        quantity: 1,
        unit: "item",
        amount: 1250,
      },
      {
        code: "PR-0002",
        description: "Gutter clear",
        quantity: 1,
        unit: "item",
        amount: 200,
      },
    ],
    status: "ready",
    history: ["Verified by the planner, ready for invoicing"],
  },
  {
    id: "LBS-48102",
    address: "9 Cross St, Leeds LS1",
    client: "Leeds Building Services",
    kind: "Contract (Connect)",
    completed: "16 Oct",
    visitHours: 14,
    timesheetHours: 14,
    isTimesheetApproved: true,
    crew: [
      { operative: "J. Patel", hours: 7 },
      { operative: "M. Evans", hours: 7 },
    ],
    sor: [
      {
        code: "RF-2104",
        description: "Re-slate front pitch",
        quantity: 18,
        unit: "m2",
        amount: 1440,
      },
      {
        code: "RF-2210",
        description: "Fascia and soffit",
        quantity: 10,
        unit: "m",
        amount: 750,
      },
    ],
    status: "ready",
    history: ["Verified by the planner, ready for invoicing"],
  },
  {
    id: "LBS-48044",
    address: "5 Mill Lane, Leeds LS11",
    client: "Aire Housing",
    kind: "Contract (Connect)",
    completed: "12 Oct",
    visitHours: 12,
    timesheetHours: 12,
    isTimesheetApproved: true,
    crew: [
      { operative: "C. Hall", hours: 6 },
      { operative: "D. Reid", hours: 6 },
    ],
    sor: [
      {
        code: "RF-2104",
        description: "Re-slate",
        quantity: 20,
        unit: "m2",
        amount: 1720,
      },
    ],
    status: "paid",
    invoice: { number: "INV-1008", net: 1720, vat: 344, total: 2064 },
    history: [
      "Verified by the planner, ready for invoicing",
      "Invoice INV-1008 created",
      "Paid, moved to completed",
    ],
  },
];

// CMP CMP CMP
const CompletedJobs = () => {
  // VARS
  const [jobs, setJobs] = useState(INITIAL_JOBS);
  const [filter, setFilter] = useState<JobFilter>("all");
  const [nextInvoiceNumber, setNextInvoiceNumber] =
    useState(FIRST_INVOICE_NUMBER);
  const [detailId, setDetailId] = useState<string | null>(null);
  const [returnId, setReturnId] = useState<string | null>(null);
  const [payId, setPayId] = useState<string | null>(null);
  const [invoiceView, setInvoiceView] = useState<InvoiceView | null>(null);

  const countStatus = (status: JobStatus) =>
    jobs.filter((job) => job.status === status).length;
  const readyJobs = jobs.filter((job) => job.status === "ready");
  const readyValue = readyJobs.reduce((sum, job) => sum + getNet(job), 0);
  const exportCount = countStatus("invoiced") + countStatus("paid");

  const findJob = (id: string | null) => jobs.find((job) => job.id === id);

  const filterOptions: { value: JobFilter; label: string }[] = [
    { value: "all", label: `All · ${jobs.length}` },
    { value: "ready", label: `Ready · ${countStatus("ready")}` },
    { value: "invoiced", label: `Invoiced · ${countStatus("invoiced")}` },
    { value: "returned", label: `With planner · ${countStatus("returned")}` },
    { value: "paid", label: `Paid · ${countStatus("paid")}` },
  ];

  const visibleJobs = jobs.filter(
    ({ status }) => filter === "all" || status === filter,
  );

  // FUNCTIONS
  const updateJob = (id: string, changes: Partial<CompletedJob>) =>
    setJobs((current) =>
      current.map((job) => (job.id === id ? { ...job, ...changes } : job)),
    );

  const scrollToJobs = () =>
    document
      .getElementById("completed-jobs-table")
      ?.scrollIntoView({ behavior: "smooth" });

  // TODO: create the invoice through the API once the backend is available
  const handleCreateInvoice = (job: CompletedJob) => {
    if (!canInvoice(job)) {
      toast.add({
        type: "warning",
        title:
          "Timesheet not approved yet. Return the job to the planner or wait for approval.",
      });
      setDetailId(job.id);
      return;
    }

    const net = getNet(job);
    const vat = Math.round(net * VAT_RATE * 100) / 100;
    const invoice: Invoice = {
      number: `INV-${nextInvoiceNumber}`,
      net,
      vat,
      total: net + vat,
    };

    setNextInvoiceNumber((current) => current + 1);
    updateJob(job.id, {
      status: "invoiced",
      invoice,
      history: [...job.history, `Invoice ${invoice.number} created`],
    });
    setInvoiceView({
      jobId: job.id,
      title: `Invoice ${invoice.number} created`,
      text: `${job.id} · ${job.client}. Net ${formatExactMoney(net)}, VAT ${formatExactMoney(vat)}, total ${formatExactMoney(invoice.total)}.`,
    });
  };

  const handleOpenInvoice = (job: CompletedJob) =>
    setInvoiceView({
      jobId: job.id,
      title: `Invoice ${job.invoice?.number}`,
      text: "Download the invoice as a printable page (save as PDF from the print dialog) or as a CSV for your accounts package.",
    });

  // TODO: generate the real invoice file once the backend is available
  const handleDownload = (extension: "html" | "csv") => {
    const job = findJob(invoiceView?.jobId ?? null);
    if (!job?.invoice) return;

    toast.add({
      type: "success",
      title: `Downloaded ${job.invoice.number}.${extension}`,
    });
  };

  // TODO: notify the planner through the API once the backend is available
  const handleReturn = ({ reason }: ReturnValues) => {
    const job = findJob(returnId);
    if (!job) return;

    updateJob(job.id, {
      status: "returned",
      returnReason: reason,
      history: [...job.history, `Returned to the planner: ${reason}`],
    });
    toast.add({
      type: "success",
      title: `${job.id} returned to the planner. They have been notified.`,
    });
  };

  const handleMarkPaid = () => {
    const job = findJob(payId);
    if (!job) return;

    updateJob(job.id, {
      status: "paid",
      history: [...job.history, "Paid, moved to completed"],
    });
    toast.add({
      type: "success",
      title: `${job.id} marked paid and completed`,
    });
  };

  const columns: AppTableColumn<CompletedJob>[] = [
    {
      key: "id",
      label: "Job",
      render: ({ id, kind }) => (
        <div className="flex flex-col">
          <span className="font-semibold">{id}</span>
          <span className="text-muted-foreground">{kind}</span>
        </div>
      ),
    },
    {
      key: "address",
      label: "Site / client",
      render: ({ address, client }) => (
        <div className="flex flex-col">
          <span>{address}</span>
          <span className="text-muted-foreground">{client}</span>
        </div>
      ),
    },
    { key: "completed", label: "Completed" },
    {
      key: "value",
      label: "Value excl. VAT",
      align: "right",
      render: (job) => (
        <div className="flex flex-col">
          <span>{formatMoney(getNet(job))}</span>
          {job.invoice && (
            <span className="text-muted-foreground">{job.invoice.number}</span>
          )}
        </div>
      ),
    },
    {
      key: "timesheet",
      label: "Timesheet",
      render: (job) => {
        const { tone, label } = getTimesheetCheck(job);

        return <StatusBadge label={label} tone={tone} />;
      },
    },
    {
      key: "status",
      label: "Status",
      render: ({ status, returnReason }) => (
        <div className="flex flex-col items-start gap-1">
          <StatusBadge {...STATUS_BADGES[status]} />
          {returnReason && (
            <span className="text-muted-foreground">{returnReason}</span>
          )}
        </div>
      ),
    },
    {
      key: "action",
      label: "",
      render: (job) => (
        <div className="flex items-center justify-end gap-2">
          <Button variant="outline" onClick={() => setDetailId(job.id)}>
            Details
          </Button>

          {job.status === "ready" && (
            <>
              <Button onClick={() => handleCreateInvoice(job)}>
                Create invoice
              </Button>
              <Button variant="outline" onClick={() => setReturnId(job.id)}>
                Return
              </Button>
            </>
          )}

          {job.status === "invoiced" && (
            <>
              <Button
                variant="outline"
                leftIcon={<Download />}
                onClick={() => handleOpenInvoice(job)}
              >
                Download
              </Button>
              <Button onClick={() => setPayId(job.id)}>Mark paid</Button>
            </>
          )}

          {job.status === "paid" && (
            <Button
              variant="outline"
              leftIcon={<Download />}
              onClick={() => handleOpenInvoice(job)}
            >
              Download
            </Button>
          )}

          {job.status === "returned" && (
            <span className="text-muted-foreground">
              Waiting for the planner
            </span>
          )}
        </div>
      ),
    },
  ];

  // JSX JSX JSX
  return (
    <PageFlexCol>
      <PageHeader
        pageHeading="Completed jobs"
        pageDescription="Jobs the planners have verified. Each one is linked to its approved timesheet. Create the invoice, download it, mark it paid, or send it back to the planner if something needs clarifying."
        pageHeaderRightSection={
          <Badge variant="secondary" className="h-auto gap-1.5">
            <Lock /> Job details are read only
          </Badge>
        }
      />

      <div className="flex flex-col gap-4">
        {/* DIVIDER Your week in four steps ------------------------- */}
        <SectionCard
          title="Your week in four steps"
          icon={Flag}
          action={
            <span className="text-muted-foreground">
              do them in order, each one opens the right page
            </span>
          }
        >
          <CardGrid columns={4}>
            <LinkCard
              title="1. Invoice completed jobs"
              description={
                readyJobs.length > 0
                  ? `${readyJobs.length} ready to invoice`
                  : "All invoiced"
              }
              icon={Receipt}
              tone={readyJobs.length > 0 ? "warning" : "success"}
              onClick={scrollToJobs}
            />
            {/* NOTE: the supplier refunds and workers pay pages are not built yet, so these open Pay & tax */}
            <LinkCard
              title="2. Send to your accounts package"
              description={`${exportCount} ${exportCount === 1 ? "invoice" : "invoices"} to export`}
              icon={Upload}
              to="/accounts/invoicing-and-exports"
            />
            <LinkCard
              title="3. Pay workers"
              description="12 people, timesheets approved"
              icon={PoundSterling}
              to="/accounts/pay-and-tax"
            />
            <LinkCard
              title="4. Supplier refunds"
              description="2 to claim"
              icon={RotateCcw}
              to="/accounts/pay-and-tax"
            />
          </CardGrid>
        </SectionCard>

        {/* DIVIDER Stat cards ------------------------- */}
        <CardGrid columns={4}>
          <StatCard
            label="Ready to invoice"
            value={readyJobs.length}
            icon={Receipt}
            description={`${formatMoney(readyValue)} excl. VAT`}
          />
          <StatCard
            label="Invoiced"
            value={countStatus("invoiced")}
            icon={Clock}
            description="awaiting payment"
          />
          <StatCard
            label="With the planner"
            value={countStatus("returned")}
            icon={Flag}
            description="clarification needed"
          />
          <StatCard
            label="Paid / completed"
            value={countStatus("paid")}
            icon={Check}
            description="closed"
          />
        </CardGrid>

        {/* DIVIDER Jobs table ------------------------- */}
        <div id="completed-jobs-table">
          <SectionCard title="Verified jobs" icon={Receipt}>
            <div className="flex flex-col gap-4">
              <div className="overflow-x-auto overflow-y-hidden">
                <SegmentedToggle
                  options={filterOptions}
                  value={filter}
                  onChange={setFilter}
                  ariaLabel="Filter the completed jobs"
                />
              </div>

              <AppTable columns={columns} data={visibleJobs} />
            </div>
          </SectionCard>
        </div>
      </div>

      {/* DIVIDER Dialogs ------------------------- */}
      <CompletedJobDetailsDialog
        job={findJob(detailId)}
        onClose={() => setDetailId(null)}
      />
      <ReturnToPlannerDialog
        job={findJob(returnId)}
        onClose={() => setReturnId(null)}
        onSubmit={handleReturn}
      />
      <InvoiceDialog
        view={invoiceView}
        onClose={() => setInvoiceView(null)}
        onDownload={handleDownload}
      />
      <MarkPaidDialog
        job={findJob(payId)}
        onClose={() => setPayId(null)}
        onSubmit={handleMarkPaid}
      />
    </PageFlexCol>
  );
};

export default CompletedJobs;

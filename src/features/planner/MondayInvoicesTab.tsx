// IMPORTS
import { CalendarCheck, CheckCircle, Plus, Receipt, Users } from "lucide-react";
import { useState } from "react";

import AppTable from "@/components/common/AppTable";
import ColorLegend from "@/components/common/ColorLegend";
import DonutChart from "@/components/common/DonutChart";
import PageHeader from "@/components/common/PageHeader";
import SectionCard from "@/components/common/SectionCard";
import StatusBadge from "@/components/common/StatusBadge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "@/components/ui/toast";
import {
  INVOICE_JOB_CHARGES,
  SUPPLIER_INVOICES,
} from "@/dummy-data/planner/supplierInvoices";
import type {
  InvoiceState,
  SupplierInvoice,
  SupplierInvoiceValues,
} from "@/types/planner";
import type { AppTableColumn, ColorLegendItem, StatusTone } from "@/types/ui";
import { formatExactMoney } from "@/utils/format";

import CreditNoteEntry from "./CreditNoteEntry";
import InvoiceAllocation from "./InvoiceAllocation";
import SupplierInvoiceEntry from "./SupplierInvoiceEntry";

// TYPES
type InvoicesView = "list" | "enter" | "allocate" | "credit";

type RotationRow = {
  monday: string;
  covers: string;
  assigned: string;
  status: string;
  statusTone: StatusTone;
  isCurrentWeek: boolean;
};

// CONSTANTS
const ROTATION: RotationRow[] = [
  {
    monday: "12 Oct",
    covers: "5–11 Oct",
    assigned: "Planner A",
    status: "Done",
    statusTone: "success",
    isCurrentWeek: false,
  },
  {
    monday: "19 Oct",
    covers: "12–18 Oct",
    assigned: "Planner B (you)",
    status: "In progress",
    statusTone: "warning",
    isCurrentWeek: true,
  },
  {
    monday: "26 Oct",
    covers: "19–25 Oct",
    assigned: "Planner C",
    status: "Upcoming",
    statusTone: "neutral",
    isCurrentWeek: false,
  },
  {
    monday: "2 Nov",
    covers: "26 Oct – 1 Nov",
    assigned: "Planner A",
    status: "Upcoming",
    statusTone: "neutral",
    isCurrentWeek: false,
  },
];

const STATE_BADGE: Record<InvoiceState, { label: string; tone: StatusTone }> = {
  allocated: { label: "Allocated", tone: "success" },
  "needs-allocation": { label: "Needs allocation", tone: "warning" },
  "not-entered": { label: "Not entered", tone: "danger" },
};

const PROGRESS_LEGEND: ColorLegendItem[] = [
  { label: "6 entered and allocated", tone: "success" },
  { label: "2 entered, not allocated", tone: "warning" },
  { label: "2 still to enter", tone: "danger" },
];

const ROTATION_COLUMNS: AppTableColumn<RotationRow>[] = [
  {
    key: "monday",
    label: "Monday",
    render: ({ monday, isCurrentWeek }) =>
      isCurrentWeek ? <b>{monday}</b> : monday,
  },
  { key: "covers", label: "Covers" },
  {
    key: "assigned",
    label: "Assigned",
    render: ({ assigned, isCurrentWeek }) =>
      isCurrentWeek ? <b>{assigned}</b> : assigned,
  },
  {
    key: "status",
    label: "Status",
    render: ({ status, statusTone }) => (
      <StatusBadge label={status} tone={statusTone} />
    ),
  },
];

// HELPER FUNCTIONS
const getInvoiceColumns = (
  onEnter: (invoice: SupplierInvoice) => void,
  onAllocate: (invoice: SupplierInvoice) => void,
): AppTableColumn<SupplierInvoice>[] => [
  { key: "supplier", label: "Supplier" },
  { key: "invoiceNo", label: "Invoice no." },
  { key: "date", label: "Date" },
  {
    key: "net",
    label: "Net",
    align: "right",
    render: ({ net }) => formatExactMoney(net),
  },
  {
    key: "state",
    label: "State",
    render: ({ state }) => <StatusBadge {...STATE_BADGE[state]} />,
  },
  {
    key: "action",
    label: "",
    render: (invoice) =>
      invoice.state === "not-entered" ? (
        <Button variant="default" onClick={() => onEnter(invoice)}>
          Enter
        </Button>
      ) : (
        <Button variant="outline" onClick={() => onAllocate(invoice)}>
          {invoice.state === "needs-allocation" ? "Allocate" : "View"}
        </Button>
      ),
  },
];

// CMP CMP CMP
const MondayInvoicesTab = () => {
  // VARS
  const [invoices, setInvoices] = useState(SUPPLIER_INVOICES);
  const [view, setView] = useState<InvoicesView>("list");
  // Invoice that is entered, allocated or credited, empty for a brand new one
  const [selectedNo, setSelectedNo] = useState("");

  const selectedInvoice = invoices.find(
    ({ invoiceNo }) => invoiceNo === selectedNo,
  );
  // A credit note needs to know how the invoice was split across jobs
  const creditableInvoices = invoices.filter(
    ({ state, invoiceNo }) =>
      state === "allocated" && INVOICE_JOB_CHARGES[invoiceNo] !== undefined,
  );

  // FUNCTIONS
  const handleOpenEntry = (invoice?: SupplierInvoice) => {
    setSelectedNo(invoice?.invoiceNo ?? "");
    setView("enter");
  };

  const handleOpenAllocation = (invoice: SupplierInvoice) => {
    setSelectedNo(invoice.invoiceNo);
    setView("allocate");
  };

  // TODO: save the invoice through the API once the backend is available
  const handleSaveInvoice = (values: SupplierInvoiceValues) => {
    const invoiceNo = values.invoiceNo.trim();
    const net = Number(values.net);
    const date = new Date(values.invoiceDate).toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      timeZone: "UTC",
    });
    const isListed = invoices.some(
      (invoice) =>
        invoice.supplier === values.supplier &&
        invoice.invoiceNo.toUpperCase() === invoiceNo.toUpperCase(),
    );
    const entered: SupplierInvoice = {
      supplier: values.supplier,
      invoiceNo,
      date,
      net,
      state: "needs-allocation",
      enteredBy: "Planner B (you)",
    };

    // An invoice that was waiting to be entered is updated, any other one is added
    setInvoices((current) =>
      isListed
        ? current.map((invoice) =>
            invoice.supplier === values.supplier &&
            invoice.invoiceNo.toUpperCase() === invoiceNo.toUpperCase()
              ? entered
              : invoice,
          )
        : [...current, entered],
    );
    setSelectedNo(invoiceNo);
    setView("allocate");
    toast.add({
      type: "success",
      title: "Invoice saved. Now allocate across jobs",
    });
  };

  const handleReconciled = (invoiceNo: string) => {
    setInvoices((current) =>
      current.map((invoice) =>
        invoice.invoiceNo === invoiceNo
          ? { ...invoice, state: "allocated" }
          : invoice,
      ),
    );
  };

  // JSX JSX JSX
  if (view === "enter") {
    return (
      <SupplierInvoiceEntry
        key={selectedNo}
        invoices={invoices}
        initial={
          selectedInvoice?.state === "not-entered" ? selectedInvoice : undefined
        }
        onBack={() => setView("list")}
        onSave={handleSaveInvoice}
        onOpenExisting={(invoiceNo) => {
          setSelectedNo(invoiceNo);
          setView("allocate");
        }}
      />
    );
  }

  if (view === "allocate" && selectedInvoice) {
    return (
      <InvoiceAllocation
        key={selectedInvoice.invoiceNo}
        invoice={selectedInvoice}
        onBack={() => setView("list")}
        onCreditNote={() => setView("credit")}
        onReconciled={handleReconciled}
      />
    );
  }

  if (view === "credit") {
    return (
      <CreditNoteEntry
        invoices={creditableInvoices}
        initialInvoiceNo={selectedNo}
        onBack={() => setView("list")}
      />
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {/* DIVIDER Header ------------------------- */}
      <PageHeader
        pageHeading="Supplier invoices: Monday 19 Oct"
        pageDescription="Covers invoices dated Monday 12 – Sunday 18 Oct 2026. This task appears only for the assigned planner."
        pageHeaderRightSection={
          <div className="flex gap-2">
            <Button to="?tab=suppliers" variant="outline" leftIcon={<Users />}>
              Suppliers
            </Button>
            <Button
              variant="default"
              leftIcon={<Plus />}
              onClick={() => handleOpenEntry()}
            >
              Enter invoice
            </Button>
          </div>
        }
      />

      {/* DIVIDER Assignment banner ------------------------- */}
      <div className="flex items-center gap-3 rounded-lg border border-success/30 bg-success-soft px-4 py-3 text-sm">
        <CheckCircle className="size-4 shrink-0 text-success" />
        <span>
          <b>You are assigned this Monday.</b> Planner B (you) · next Monday 26
          Oct goes to Planner C.
        </span>
      </div>

      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[3fr_2fr]">
        {/* DIVIDER Rotation ------------------------- */}
        <SectionCard
          title="Rotation"
          icon={CalendarCheck}
          action={
            <span className="text-sm text-muted-foreground">
              three planners, equal authority
            </span>
          }
        >
          <div className="flex flex-col gap-3">
            <AppTable columns={ROTATION_COLUMNS} data={ROTATION} />
            <p className="text-muted-foreground">
              If the assigned planner is away, either of the other two can take
              over. Handover is recorded.
            </p>
          </div>
        </SectionCard>

        {/* DIVIDER Progress ------------------------- */}
        <SectionCard title="Progress" icon={CheckCircle}>
          <div className="flex flex-col items-center gap-4">
            <DonutChart
              segments={[
                { label: "Entered and allocated", value: 6, tone: "success" },
                { label: "Entered, not allocated", value: 2, tone: "warning" },
                { label: "Still to enter", value: 2, tone: "danger" },
              ]}
              centerLabel="entered"
              centerValue="6/10"
            />
            <ColorLegend items={PROGRESS_LEGEND} orientation="vertical" />
          </div>
        </SectionCard>
      </div>

      {/* DIVIDER Invoices table ------------------------- */}
      <Card className="rounded-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 font-semibold">
            <Receipt className="size-4 text-primary-light" />
            Invoices for the period
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <AppTable
            columns={getInvoiceColumns(handleOpenEntry, handleOpenAllocation)}
            data={invoices}
          />
          <p className="text-muted-foreground">
            Invoices are keyed in by hand. There is no automatic invoice
            reading. Credit notes:{" "}
            <Button
              variant="link"
              className="h-auto p-0 text-success"
              onClick={() => setView("credit")}
            >
              record a credit note
            </Button>
            .
          </p>
        </CardContent>
      </Card>

      <p className="text-muted-foreground">
        Sample data for design review only.
      </p>
    </div>
  );
};

export default MondayInvoicesTab;

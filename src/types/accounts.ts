import type { StatusTone } from "@/types/ui";

export type JobStatus = "ready" | "invoiced" | "paid" | "returned";

export type SorLine = {
  code: string;
  description: string;
  quantity: number;
  unit: string;
  amount: number;
};

export type CrewHours = { operative: string; hours: number };

export type Invoice = {
  number: string;
  net: number;
  vat: number;
  total: number;
};

export type CompletedJob = {
  id: string;
  address: string;
  client: string;
  kind: string;
  completed: string;
  // Hours recorded on the job visits and hours on the approved timesheet
  visitHours: number;
  timesheetHours: number;
  isTimesheetApproved: boolean;
  crew: CrewHours[];
  sor: SorLine[];
  status: JobStatus;
  invoice?: Invoice;
  returnReason?: string;
  history: string[];
};

export type TimesheetCheck = {
  tone: StatusTone;
  label: string;
  text: string;
};

export type ReturnValues = { reason: string; note: string };

export type PayValues = { reference: string };

export type InvoiceView = { jobId: string; title: string; text: string };

export type ExportJobStatus = "ready" | "invoiced";

export type ExportJob = {
  id: string;
  address: string;
  client: string;
  value: number;
  status: ExportJobStatus;
  sor: SorLine[];
  // Number of the invoice, when one was created
  invoiceNumber?: string;
  exportedOn?: string;
  batch?: string;
};

export type RaiseValues = { problem: string };

export type ScaffoldBatchStatus = "draft" | "sent" | "reapproval" | "approved";

export type CisStatus = "Verified" | "Unverified" | "Gross status";

export type CisRow = {
  name: string;
  gang: string;
  hours: number;
  gross: number;
  status: CisStatus;
  // CIS deduction rate in percent
  rate: number;
};

export type CisWeek = {
  weekEnding: string;
  // Locked weeks cannot change hours or rates
  isLocked: boolean;
  rows: CisRow[];
};

export type PayRow = {
  name: string;
  gang: string;
  gross: number;
  cis: number;
  net: number;
  // The payable amount is only known once CIS was applied
  isCisApplied: boolean;
};

export type CreditStatus = "open" | "refunded";

export type SupplierCredit = {
  id: string;
  supplier: string;
  // Reference of the original supplier bill
  ref: string;
  amount: number;
  reason: string;
  date: string;
  status: CreditStatus;
  refund?: { reference: string; date: string };
};

export type CreditNoteValues = {
  bill: string;
  creditNumber: string;
  creditDate: string;
  amount: string;
  reason: string;
  // The credit given to each job, in the order of the split table
  splits: string[];
};

export type RefundValues = { reference: string };

export type QuickBooksValues = {
  vatTreatment: "20" | "reverse-charge" | "0";
  // The ids of the ticked checklist items
  checks: string[];
};

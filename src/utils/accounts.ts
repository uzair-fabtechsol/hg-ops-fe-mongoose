import type {
  CisWeek,
  CompletedJob,
  ExportJob,
  PayRow,
  TimesheetCheck,
} from "@/types/accounts";

// Total value of the approved SOR lines, excl. VAT
export const getNet = ({ sor }: CompletedJob) =>
  sor.reduce((sum, { amount }) => sum + amount, 0);

// Compares the approved timesheet with the hours recorded on the job visits
export const getTimesheetCheck = (job: CompletedJob): TimesheetCheck => {
  const { isTimesheetApproved, timesheetHours, visitHours } = job;

  if (!isTimesheetApproved) {
    return {
      tone: "danger",
      label: "Not approved",
      text: "Timesheet not approved yet. Invoicing is blocked until the planner approves it.",
    };
  }

  const difference = Math.abs(timesheetHours - visitHours);

  if (difference > 0.01) {
    return {
      tone: "warning",
      label: "Hours differ",
      text: `Timesheet shows ${timesheetHours} h but the job visits record ${visitHours} h (${difference.toFixed(1)} h difference). Invoice is allowed, or return it to the planner to clarify.`,
    };
  }

  return {
    tone: "success",
    label: "Approved",
    text: `Timesheet approved. ${timesheetHours} h matches the ${visitHours} h recorded on the job visits.`,
  };
};

export const canInvoice = ({ status, isTimesheetApproved }: CompletedJob) =>
  status === "ready" && isTimesheetApproved;

const XERO_HEADER =
  "*ContactName,*InvoiceNumber,Reference,*Description,*Quantity,*UnitAmount,*AccountCode,*TaxType";

// Wraps a value in quotes when it has a comma or a quote, so the CSV stays valid
const toCsvCell = (value: string | number) => {
  const text = String(value);

  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
};

// One CSV row per SOR line, in the format Xero imports
export const buildXeroCsv = (jobs: ExportJob[]) => {
  const rows = jobs.flatMap(({ id, client, invoiceNumber, sor }) =>
    sor.map(({ code, description, quantity, amount }) =>
      [
        client,
        invoiceNumber ?? id,
        id,
        `${code} ${description}`,
        quantity,
        quantity ? (amount / quantity).toFixed(2) : "0.00",
        "200",
        "Tax 20",
      ]
        .map(toCsvCell)
        .join(","),
    ),
  );

  return `${[XERO_HEADER, ...rows].join("\n")}\n`;
};

// The payment list of a week: gross, CIS deduction and net for each operative
export const getPayRows = (
  week: CisWeek,
  appliedNames: Set<string>,
): PayRow[] =>
  week.rows.map(({ name, gang, gross, rate }) => {
    const isCisApplied = appliedNames.has(name);
    const cis = isCisApplied ? Math.round(gross * rate) / 100 : 0;

    return { name, gang, gross, cis, net: gross - cis, isCisApplied };
  });

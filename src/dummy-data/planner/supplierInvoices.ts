import type { InvoiceJobCharge, SupplierInvoice } from "@/types/planner";

export const SUPPLIER_INVOICES: SupplierInvoice[] = [
  {
    supplier: "Leeds Roof Supplies",
    invoiceNo: "LRS-77412",
    date: "12 Oct",
    net: 1284,
    state: "allocated",
    enteredBy: "12 Oct by Planner A",
  },
  {
    supplier: "Pennine Timber Ltd",
    invoiceNo: "PT-20931",
    date: "13 Oct",
    net: 412.5,
    state: "allocated",
    enteredBy: "13 Oct by Planner A",
  },
  {
    supplier: "Yorkshire Fixings",
    invoiceNo: "YF-5530",
    date: "14 Oct",
    net: 186.2,
    state: "needs-allocation",
    enteredBy: "19 Oct by Planner B",
  },
  {
    supplier: "Aire Valley Plant Hire",
    invoiceNo: "AVP-1180",
    date: "15 Oct",
    net: 640,
    state: "needs-allocation",
    enteredBy: "19 Oct by Planner B",
  },
  {
    supplier: "Leeds Roof Supplies",
    invoiceNo: "LRS-77455",
    date: "16 Oct",
    net: 2310.4,
    state: "not-entered",
    enteredBy: "",
  },
  {
    supplier: "Pennine Timber Ltd",
    invoiceNo: "PT-20977",
    date: "17 Oct",
    net: 98,
    state: "not-entered",
    enteredBy: "",
  },
];

// How the allocated invoices were split across jobs, used to record credit notes
export const INVOICE_JOB_CHARGES: Record<string, InvoiceJobCharge[]> = {
  "LRS-77412": [
    { job: "LBS-48213", address: "22 Park Lane", amount: 780 },
    { job: "LBS-48140", address: "3 Hill Rd", amount: 504 },
  ],
  "PT-20931": [{ job: "LBS-48102", address: "9 Cross St", amount: 412.5 }],
};

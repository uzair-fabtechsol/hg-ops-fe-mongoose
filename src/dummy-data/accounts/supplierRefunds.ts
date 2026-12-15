import type { SupplierCredit } from "@/types/accounts";

export const SUPPLIER_BILLS = [
  {
    value: "LRS-77412",
    label: "LRS-77412 · Leeds Roof Supplies · £1,284.00",
    supplier: "Leeds Roof Supplies",
  },
  {
    value: "PT-20931",
    label: "PT-20931 · Pennine Timber Ltd · £642.50",
    supplier: "Pennine Timber Ltd",
  },
];

// The jobs a credit note can be split across
export const SPLIT_JOBS = [
  { job: "LBS-48213", site: "22 Park Lane", originalCharge: 780 },
  { job: "LBS-48140", site: "3 Hill Rd", originalCharge: 504 },
];

export const INITIAL_CREDITS: SupplierCredit[] = [
  {
    id: "CN-0231",
    supplier: "Travis Perkins",
    ref: "TP-88412",
    amount: 214.5,
    reason: "Returned slate, wrong size",
    date: "16 Oct",
    status: "open",
  },
  {
    id: "CN-0229",
    supplier: "Jewson",
    ref: "JW-30021",
    amount: 96,
    reason: "Short delivery",
    date: "14 Oct",
    status: "refunded",
    refund: { reference: "BACS 18 Oct", date: "18 Oct" },
  },
];

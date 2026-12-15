import { z } from "zod";

export const SUPPLIERS = [
  "Leeds Roof Supplies",
  "Pennine Timber Ltd",
  "Yorkshire Fixings",
  "Aire Valley Plant Hire",
];

// Jobs an invoice can be split across
export const ALLOCATION_JOBS = [
  { value: "LBS-48213", address: "22 Park Lane" },
  { value: "LBS-48177", address: "22 Park Lane (variation)" },
  { value: "LBS-48140", address: "3 Hill Rd" },
  { value: "LBS-48102", address: "9 Cross St" },
  { value: "PRV-0112", address: "Private fixed job" },
];

const isAmount = (value: string) => value.trim() !== "" && Number(value) >= 0;

export const SUPPLIER_INVOICE_SCHEMA = z.object({
  supplier: z.string().min(1, "Choose the supplier"),
  invoiceNo: z.string().trim().min(1, "Enter the invoice number"),
  invoiceDate: z.string().min(1, "Choose the invoice date"),
  dueDate: z.string().min(1, "Choose the due date"),
  net: z
    .string()
    .refine(
      (value) => isAmount(value) && Number(value) > 0,
      "Enter the net amount above zero",
    ),
  vat: z.string().refine(isAmount, "Enter the VAT amount, or 0"),
  notes: z.string(),
});

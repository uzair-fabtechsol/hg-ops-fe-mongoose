import { z } from "zod";

import { parseMoney } from "@/utils/format";

export const STANDALONE_JOB_SCHEMA = z.object({
  customer: z.string().min(1, "Choose a customer"),
  contractReference: z
    .string()
    .trim()
    .min(1, "A contract / PO reference is required"),
  siteAddress: z.string().trim().min(1, "A site address is required"),
  type: z.string().min(1, "Choose a type"),
  priority: z.string().min(1, "Choose a priority"),
  agreedValue: z
    .string()
    .refine((value) => parseMoney(value) > 0, "Enter a value above zero"),
  requiredBy: z.string(),
  scopeNotes: z.string(),
});

export const STANDALONE_CUSTOMERS = [
  { value: "dock-street", label: "Dock Street Logistics Ltd" },
  { value: "calder", label: "Calder Developments" },
  { value: "private-new", label: "Private customer (new)" },
];

export const STANDALONE_TYPES = [
  { value: "new-erection", label: "New erection" },
  { value: "alteration", label: "Alteration" },
  { value: "extension", label: "Extension" },
];

export const STANDALONE_PRIORITIES = [
  { value: "standard", label: "Standard" },
  { value: "deadline", label: "Deadline" },
  { value: "emergency", label: "Emergency" },
];

export const STANDALONE_NEXT_STEPS = [
  "Enters the erections queue as approved (customer agreement recorded)",
  "Same 7-day inspection cycle and Do Not Use rules",
  "Strike only after your authorisation",
  "Billable at 100% after handover; reported as external",
];

import { z } from "zod";

import type { ScaffoldStage } from "@/types/planner";
import type { StatusBadgeItem } from "@/types/ui";

// Roofing jobs a scaffold can be requested for. The site comes from the job.
export const SCAFFOLD_JOBS = [
  {
    value: "LBS-48213",
    address: "22 Park Lane, Leeds LS6",
    client: "Leeds Building Services",
  },
  {
    value: "PRV-0112",
    address: "41 Moor Rd, Leeds LS6",
    client: "Mr D. Thornton",
  },
  {
    value: "LBS-48140",
    address: "3 Hill Rd, Leeds LS11",
    client: "Aire Housing",
  },
  {
    value: "LBS-48230",
    address: "Unit 3, Canal Rd, Leeds LS11",
    client: "Leeds Building Services",
  },
  {
    value: "LBS-48195",
    address: "31 Oak St, Leeds LS9",
    client: "Aire Housing",
  },
  {
    value: "LBS-48244",
    address: "Unit 7, Mill Lane, Leeds LS11",
    client: "Leeds Building Services",
  },
  {
    value: "PRV-0113",
    address: "5 Beech Ave, Leeds LS8",
    client: "Mrs A. Thompson",
  },
];

export const SCAFFOLD_REQUIREMENTS = [
  "Full roof access",
  "Edge protection",
  "Chimney or gable access",
  "Loading bay",
  "Pavement or road licence",
  "Debris netting or sheeting",
];

// The steps a scaffold request goes through, in order
export const SCAFFOLD_STEPS = [
  "Raised",
  "Planner review",
  "Client approval",
  "Unallocated Scaffolding",
  "Erecting",
  "Handed over",
];

// Index of the step a request is at. A request that is handed over has finished every step.
export const SCAFFOLD_STAGE_STEP: Record<ScaffoldStage, number> = {
  planner: 1,
  client: 2,
  approved: 3,
  erecting: 4,
  ready: SCAFFOLD_STEPS.length,
  declined: 2,
};

export const SCAFFOLD_STATUS_BADGES: Record<ScaffoldStage, StatusBadgeItem> = {
  planner: { label: "With the planner", tone: "warning" },
  client: { label: "Waiting for client", tone: "neutral" },
  approved: { label: "Approved: Unallocated Scaffolding", tone: "success" },
  erecting: { label: "Allocated: being erected", tone: "neutral" },
  ready: { label: "Handed over: ready", tone: "success" },
  declined: { label: "Client declined", tone: "danger" },
};

export const SCAFFOLD_APPROVAL_SOURCES = [
  "Connect status",
  "Client email",
  "Phone call (noted)",
];

const metres = (message: string) =>
  z
    .string()
    .trim()
    .min(1, message)
    .refine((value) => Number(value) > 0, "Enter a number above zero");

export const SCAFFOLD_REQUEST_SCHEMA = z.object({
  job: z.string().min(1, "Choose the roofing job"),
  location: z
    .string()
    .trim()
    .min(1, "Say where on the building the scaffold is needed"),
  height: metres("Enter the rough height"),
  width: metres("Enter the rough width or length"),
  // Optional, but it must be a real number when it is filled in
  depth: z
    .string()
    .trim()
    .refine(
      (value) => value === "" || Number(value) > 0,
      "Enter a number above zero",
    ),
  neededBy: z.string(),
  requirements: z.array(z.string()),
  notes: z.string(),
  photos: z
    .array(z.string())
    .min(1, "Add at least one photo showing where the scaffold is needed"),
});

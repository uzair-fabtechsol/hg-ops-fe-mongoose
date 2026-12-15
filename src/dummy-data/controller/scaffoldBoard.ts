import type { BoardGangJob, BoardQueueJob } from "@/types/controller";

const openJob = (scaffold: string) => ({
  label: "Open",
  to: `/controller/scaffolds/${scaffold}`,
});
const INSPECTIONS_PATH = "/controller/inspections-and-safety";

export const BOARD_QUEUE_TOTAL = 164;

export const BOARD_QUEUE: BoardQueueJob[] = [
  {
    id: "LBS-48230",
    title: "LBS-48230 · 14 Elm Rd",
    description: "Emergency · approved 20 Oct · 0 d",
    tone: "danger",
  },
  {
    id: "LBS-48140",
    title: "LBS-48140 · 3 Hill Rd (alteration)",
    description: "Deadline 27 Oct · aged 6 d",
    tone: "warning",
  },
  {
    id: "LBS-48102",
    title: "LBS-48102 · 9 Cross St",
    description: "Standard · aged 27 d",
  },
  {
    id: "PRV-0112",
    title: "PRV-0112 · 41 Oak Ave",
    description: "Standard · aged 19 d",
  },
];

export const GANG_LEADS = {
  S1: "A. Walker (lead)",
  S2: "R. Marsh (lead)",
};

export const BOARD_GANG_JOBS: Record<"S1" | "S2", BoardGangJob[]> = {
  S1: [
    {
      title: "SC-0387 · 22 Park Lane",
      description: "Handed over 20 Oct",
      status: { label: "Handed over", tone: "success" },
      action: openJob("SC-0387"),
    },
    {
      title: "SC-0385 · 3 Hill Rd",
      description: "Erecting · due Thu 22 Oct",
      tone: "warning",
      status: { label: "In progress", tone: "warning" },
      action: openJob("SC-0385"),
    },
    {
      title: "SC-0379 · 9 Cross St",
      description: "Inspection due 23 Oct",
      status: { label: "Inspection 3 d", tone: "success" },
      action: { label: "Register", to: INSPECTIONS_PATH },
    },
  ],
  S2: [
    {
      title: "SC-0381 · Unit 4, Dock St",
      description: "Standalone · external customer",
      status: { label: "Handed over", tone: "success" },
      action: openJob("SC-0381"),
    },
    {
      title: "SC-0344 · Mill Lane",
      description: "Do Not Use · inspection overdue",
      tone: "danger",
      status: { label: "Do Not Use", tone: "danger" },
      action: { label: "Manage", to: INSPECTIONS_PATH },
    },
    {
      title: "SC-0370 · 17 Kirkgate",
      description: "Inspection due today",
      tone: "warning",
      status: { label: "Due today", tone: "warning" },
      action: {
        label: "Record",
        to: "/controller/scaffolds/SC-0370/inspection",
      },
    },
  ],
};

export const INITIAL_ALLOCATION_LOG = [
  {
    title: "SC-0385 allocated to S1",
    description: "Controller · 15 Oct, 08:40",
  },
];

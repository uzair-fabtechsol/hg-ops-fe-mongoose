import type { ScaffoldToAllocate } from "@/types/controller";

const ALLOCATE_ACTION = { label: "Allocate", to: "/controller/erections" };

export const SCAFFOLDS_TO_ALLOCATE: ScaffoldToAllocate[] = [
  {
    priority: "emergency",
    item: {
      title: "EXT-213 · 24 Elm Rd, Leeds",
      description: "Standalone · waiting 5 days",
      badge: { label: "Emergency", tone: "danger" },
      action: ALLOCATE_ACTION,
    },
  },
  {
    priority: "emergency",
    item: {
      title: "LBS-48228 · 17 Cross St, Leeds",
      description: "Alteration · waiting 4 days",
      badge: { label: "Emergency", tone: "danger" },
      action: ALLOCATE_ACTION,
    },
  },
  {
    priority: "emergency",
    item: {
      title: "LBS-48213 · 22 Park Lane, Leeds",
      description: "New erection · waiting 3 days",
      badge: { label: "Emergency", tone: "danger" },
      action: ALLOCATE_ACTION,
    },
  },
  {
    priority: "emergency",
    item: {
      title: "LBS-48230 · 14 Elm Rd, Leeds",
      description: "New erection · waiting 2 days",
      badge: { label: "Emergency", tone: "danger" },
      action: ALLOCATE_ACTION,
    },
  },
  {
    priority: "deadline",
    item: {
      title: "LBS-48211 · 3 Hill Rd, Leeds",
      description: "Extension · waiting 9 days",
      badge: { label: "Deadline", tone: "warning" },
      action: ALLOCATE_ACTION,
    },
  },
  {
    priority: "deadline",
    item: {
      title: "LBS-48205 · 40 Station Rd, Leeds",
      description: "New erection · waiting 8 days",
      badge: { label: "Deadline", tone: "warning" },
      action: ALLOCATE_ACTION,
    },
  },
];

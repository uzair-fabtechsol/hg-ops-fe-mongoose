import type { ItemsListItem } from "@/types/ui";

// Where each gang is today, one row per gang
export const GANG_MONITOR: ItemsListItem[] = [
  {
    tag: "R1",
    title: "S. Khan / T. Brown",
    description: "On site: LBS-48190 · 2 today, 0 done",
    badge: { label: "On site", tone: "success" },
  },
  {
    tag: "R2",
    title: "J. Patel / M. Evans",
    description: "Next: LBS-48213 at 08:00 · 3 today, 0 done",
    badge: { label: "Next job", tone: "neutral" },
  },
  {
    tag: "R3",
    title: "D. Shaw / L. Green",
    description: "Blocked (LBS-48221) · 1 today, 0 done",
    badge: { label: "Blocked", tone: "danger" },
  },
  {
    tag: "R4",
    title: "P. Ward / N. Ali",
    description: "On site: LBS-48201 · 2 today, 1 done",
    badge: { label: "On site", tone: "success" },
  },
  {
    tag: "R5",
    title: "C. Hall / B. Young",
    description: "On site: LBS-48230 · 3 today, 0 done",
    badge: { label: "On site", tone: "success" },
  },
  {
    tag: "R6",
    title: "K. Reid / O. Cole",
    description: "On site: LBS-48199 · 2 today, 0 done",
    badge: { label: "On site", tone: "success" },
  },
];

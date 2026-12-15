import { Flag, Layers } from "lucide-react";

import type { ChartSegment, ItemsListItem, StatCardItem } from "@/types/ui";

export const LIVE_SCAFFOLD_STATS: StatCardItem[] = [
  {
    label: "Live erections",
    value: 122,
    icon: Layers,
    description:
      "standing, handed over and in service · 2 being erected right now",
  },
  {
    label: "Requiring dismantling",
    value: 6,
    icon: Flag,
    description: "roofing finished, waiting to be struck · see ready to strike",
  },
];

export const LIVE_SCAFFOLD_RATIO: ChartSegment[] = [
  { label: "Live erections", value: 122, tone: "success" },
  { label: "Requiring dismantling", value: 6, tone: "danger" },
];

export const BEING_ERECTED_NOW: ItemsListItem[] = [
  {
    tag: "S1",
    title: "SC-0385 · 3 Hill Rd, LS11",
    description: "Erecting · started 08:00 · Aire Housing",
    badge: { label: "Live", tone: "success" },
  },
  {
    tag: "S1",
    title: "SC-0381 · Unit 4, Dock St",
    description: "Standalone erection · started 09:30",
    badge: { label: "Live", tone: "success" },
  },
];

export const HANDED_OVER_THIS_WEEK: ItemsListItem[] = [
  {
    tag: "S1",
    title: "SC-0387 · 22 Park Lane",
    description: "Handed over 20 Oct · £5,420",
    badge: { label: "In service", tone: "success" },
  },
  {
    tag: "S1",
    title: "SC-0385 · 3 Hill Rd",
    description: "Handed over 19 Oct · £3,980",
    badge: { label: "In service", tone: "success" },
  },
  {
    tag: "S2",
    title: "SC-0381 · Unit 4, Dock St",
    description: "Handed over 19 Oct · £6,200",
    badge: { label: "In service", tone: "success" },
  },
];

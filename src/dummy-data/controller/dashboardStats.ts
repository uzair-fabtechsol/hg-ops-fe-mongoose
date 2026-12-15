import { Check, Flag, Layers, List } from "lucide-react";

import type { StatCardItem } from "@/types/ui";

export const DASHBOARD_STATS: StatCardItem[] = [
  {
    label: "1 · To allocate",
    value: 164,
    icon: List,
    description: "waiting to be allocated",
    badges: [
      { label: "9 emergency or deadline", tone: "danger" },
      { label: "155 waiting", tone: "warning" },
    ],
    link: { label: "Allocate ↓", href: "#scaffolds-to-allocate" },
  },
  {
    label: "2 · Live scaffolds",
    value: 128,
    icon: Layers,
    description: "erections and dismantles",
    details: [
      { label: "Live erections", value: 122, tone: "success" },
      { label: "To dismantle", value: 6, tone: "danger" },
    ],
    link: { label: "See live ↓", href: "#live-scaffolds" },
  },
  {
    label: "3 · Ready to strike",
    value: 6,
    icon: Flag,
    description: "ready to be taken down",
    badges: [
      { label: "2 need your approval", tone: "danger" },
      { label: "1 overdue", tone: "danger" },
    ],
    link: { label: "Strike now ↓", href: "#ready-for-striking" },
  },
  {
    label: "4 · 7-day inspection",
    value: 7,
    icon: Check,
    description: "inspections to complete",
    badges: [
      { label: "1 overdue", tone: "danger" },
      { label: "2 due today", tone: "warning" },
      { label: "4 in next 3 days", tone: "success" },
      { label: "1 report to review", tone: "warning" },
    ],
    link: { label: "Inspect ↓", href: "#seven-day-inspections" },
  },
];

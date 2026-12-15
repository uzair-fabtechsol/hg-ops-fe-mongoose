import { Activity, Calendar, House, Rows3, TriangleAlert } from "lucide-react";

import type { StatCardItem } from "@/types/ui";

export const TODAY_AT_A_GLANCE: StatCardItem[] = [
  {
    label: "Live now",
    value: 8,
    icon: Activity,
    description: "jobs in progress · 15 operatives working",
  },
  {
    label: "Scheduled",
    value: 39,
    icon: Calendar,
    description: "allocated to a gang, not started",
  },
  {
    label: "Unallocated · Roofing",
    value: 6,
    icon: House,
    description: "roofing jobs waiting for a gang",
    badges: [
      { label: "2 urgent", tone: "danger" },
      { label: "4 waiting", tone: "warning" },
    ],
    link: { label: "See by category ↓", href: "#needs-attention" },
  },
  {
    label: "Unallocated · Scaffolding",
    value: 164,
    icon: Rows3,
    description: "scaffolding jobs waiting to be allocated",
    badges: [
      { label: "9 emergency or deadline", tone: "danger" },
      { label: "155 waiting", tone: "warning" },
    ],
    link: { label: "Backlog breakdown ↓", href: "#needs-attention" },
  },
  {
    label: "Overdue",
    value: 5,
    icon: TriangleAlert,
    description: "9 more due within 48 hours",
  },
];

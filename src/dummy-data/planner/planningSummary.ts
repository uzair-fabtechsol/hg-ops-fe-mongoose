import { CalendarCheck, Inbox, Play, TriangleAlert } from "lucide-react";

import type { StatCardItem } from "@/types/ui";

export const PLANNING_SUMMARY: StatCardItem[] = [
  {
    label: "Unallocated",
    value: 6,
    icon: Inbox,
    description: "waiting for a gang",
    badges: [
      { label: "2 urgent", tone: "danger" },
      { label: "4 waiting", tone: "warning" },
    ],
  },
  {
    label: "Scheduled",
    value: 79,
    icon: CalendarCheck,
    description: "7 today · 72 later",
  },
  {
    label: "Live now",
    value: 4,
    icon: Play,
    description: "jobs in progress",
    badges: [{ label: "1 blocked by RAMS", tone: "danger" }],
  },
  {
    label: "Overdue",
    value: 3,
    icon: TriangleAlert,
    description: "past deadline, not done",
  },
];

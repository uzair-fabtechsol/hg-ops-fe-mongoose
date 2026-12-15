import { Activity, Clock, Shield } from "lucide-react";

import type { ItemsListItem } from "@/types/ui";

const ALERTS_TAB = "?tab=alerts-and-actions";

export const PRIORITY_ALERTS: ItemsListItem[] = [
  {
    title: "1 scaffold marked Do Not Use",
    description:
      "Roofing work on them is blocked until a new inspection passes",
    icon: Shield,
    tone: "danger",
    action: { label: "Open", to: ALERTS_TAB },
  },
  {
    title: "1 scaffold inspection overdue",
    description: "Seven-day rule: failed or overdue sets Do Not Use",
    icon: Clock,
    tone: "danger",
    action: { label: "Open", to: ALERTS_TAB },
  },
  {
    title: "3 roofing jobs overdue",
    description: "Past their contract deadline",
    icon: Clock,
    tone: "warning",
    action: { label: "Open", to: ALERTS_TAB },
  },
];

export const LIVE_ACTIVITY: ItemsListItem[] = [
  {
    title: "Invoice raised: PRV-0112 INV-1013 (£1,740.00, due 19 Nov 2026)",
    description: "Accounts · 11:26",
    icon: Activity,
    tone: "info",
  },
  {
    title: "Started LBS-48213 at 22 Park Lane",
    description: "R2 · J. Patel · earlier today (sample)",
    icon: Activity,
    tone: "info",
  },
  {
    title: "Inspection report submitted for SC-0362",
    description: "S1 · A. Walker · earlier today (sample)",
    icon: Activity,
    tone: "info",
  },
  {
    title: "Verified LBS-48102",
    description: "Planner · earlier today (sample)",
    icon: Activity,
    tone: "info",
  },
];

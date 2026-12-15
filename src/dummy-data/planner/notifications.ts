import { FileText, Receipt, Shield, Truck } from "lucide-react";

import type { NotificationEntry } from "@/types/shared";

export const NOTIFICATIONS: NotificationEntry[] = [
  {
    id: 1,
    title: "RAMS critical failure: work blocked",
    description: "R3 · 14 Elm Rd, Leeds · edge protection failed",
    time: "Today 09:31",
    icon: Shield,
    tone: "danger",
    isUnread: true,
    action: {
      label: "Review now",
      to: "/planner/completion-review?tab=rams-review",
    },
  },
  {
    id: 2,
    title: "Variation request from the gang tablet",
    description: "R2 · 22 Park Lane · extra ridge tiles needed",
    time: "Today 08:52",
    icon: FileText,
    tone: "warning",
    isUnread: true,
    action: { label: "Open", to: "/planner/variations" },
  },
  {
    id: 3,
    title: "Material request",
    description: "R5 · 9 Cross St · 2 rolls of breathable membrane",
    time: "Today 08:20",
    icon: Truck,
    tone: "info",
    isUnread: false,
    action: { label: "Open", to: "/planner/jobs" },
  },
  {
    id: 4,
    title: "Your Monday supplier invoice task",
    description: "Invoices for 12 to 18 Oct. You are assigned this week.",
    time: "Mon 08:00",
    icon: Receipt,
    tone: "success",
    isUnread: false,
    action: { label: "Open", to: "/planner/invoices-and-stock" },
  },
];

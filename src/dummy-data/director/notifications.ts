import { Check, Clock, Receipt, Shield } from "lucide-react";

import type { NotificationEntry } from "@/types/shared";

export const NOTIFICATIONS: NotificationEntry[] = [
  {
    id: 1,
    title: "Scaffold billing batch ready to approve",
    description: "WE-23-OCT-2026 · £48,260 · 11 scaffolds",
    time: "Today 08:15",
    icon: Receipt,
    tone: "warning",
    isUnread: true,
    action: { label: "Review", to: "/director/scaffold-billing" },
  },
  {
    id: 2,
    title: "RAMS critical failure",
    description: "R3 · 14 Elm Rd, Leeds · work blocked",
    time: "Today 09:31",
    icon: Shield,
    tone: "danger",
    isUnread: true,
    action: { label: "Open", to: "/director/job-history/LBS-48213" },
  },
  {
    id: 3,
    title: "Inspection due in 3 days",
    description: "SC-0370",
    time: "Yesterday",
    icon: Clock,
    tone: "info",
    isUnread: false,
    action: { label: "Open" },
  },
  {
    id: 4,
    title: "Other director approved batch",
    description: "WE-16-OCT-2026 · Accounts has been notified",
    time: "16 Oct",
    icon: Check,
    tone: "success",
    isUnread: false,
  },
];

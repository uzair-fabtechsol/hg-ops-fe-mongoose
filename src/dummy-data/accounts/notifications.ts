import { Check, MessageSquare, Receipt, Undo2 } from "lucide-react";

import type { NotificationEntry } from "@/types/shared";

export const NOTIFICATIONS: NotificationEntry[] = [
  {
    id: 1,
    title: "Jobs verified by the planner",
    description: "LBS-48195 and LBS-48102 are ready to invoice.",
    time: "Today 09:12",
    icon: Check,
    tone: "success",
    isUnread: true,
    action: { label: "Open", to: "/accounts/completed-jobs" },
  },
  {
    id: 2,
    title: "Planner answered your query",
    description: "PRV-0112 · the hours were corrected and the job is back.",
    time: "Today 08:40",
    icon: MessageSquare,
    tone: "info",
    isUnread: true,
    action: { label: "Open", to: "/accounts/completed-jobs" },
  },
  {
    id: 3,
    title: "Scaffold batch approved by the directors",
    description: "WE-16-OCT-2026 is ready to invoice to Houston Group.",
    time: "Yesterday 16:05",
    icon: Receipt,
    tone: "warning",
    isUnread: false,
    action: {
      label: "Open",
      to: "/accounts/invoicing-and-exports?tab=scaffolding-invoice",
    },
  },
  {
    id: 4,
    title: "Supplier credit note CN-0231",
    description: "Travis Perkins · £214.50 refund is due.",
    time: "Yesterday 11:30",
    icon: Undo2,
    tone: "danger",
    isUnread: false,
    action: {
      label: "Open",
      to: "/accounts/pay-and-tax?tab=supplier-refunds",
    },
  },
];

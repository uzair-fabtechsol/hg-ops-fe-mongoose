import { Check, Layers, Receipt, Shield, Truck } from "lucide-react";

import type { NotificationEntry } from "@/types/shared";

export const NOTIFICATIONS: NotificationEntry[] = [
  {
    id: 1,
    title: "Inspection report SI-0412 for SC-0370",
    description:
      "17 Kirkgate · submitted by the scaffold gang with the dated tag photo. Two checks failed.",
    time: "Today 10:05",
    icon: Shield,
    tone: "danger",
    isUnread: true,
    action: {
      label: "Review",
      to: "/controller/inspections-and-safety?tab=reports-to-review",
    },
  },
  {
    id: 2,
    title: "Client approved scaffold variation SCR-299",
    description:
      "Side elevation over the loading bay, 8 m high x 9 m wide. Now in Unallocated Scaffolding.",
    time: "Today 08:40",
    icon: Layers,
    tone: "info",
    isUnread: true,
    action: {
      label: "Allocate",
      to: "/controller/erections?tab=erections-queue",
    },
  },
  {
    id: 3,
    title: "Material request from the scaffold tablet",
    description: "SC-0385 · 3 Hill Rd · 20 base plates",
    time: "Today 08:12",
    icon: Truck,
    tone: "warning",
    isUnread: false,
    action: { label: "Open", to: "/controller/erections?tab=scaffold-jobs" },
  },
  {
    id: 4,
    title: "Handover inspection report for SC-0387",
    description: "22 Park Lane · all checks passed.",
    time: "Yesterday 16:30",
    icon: Check,
    tone: "success",
    isUnread: false,
    action: {
      label: "Review",
      to: "/controller/inspections-and-safety?tab=reports-to-review",
    },
  },
  {
    id: 5,
    title: "Weekly billing batch is ready to prepare",
    description: "Week 12 to 18 Oct. Send it to the directors for approval.",
    time: "Mon 08:00",
    icon: Receipt,
    tone: "success",
    isUnread: false,
    action: { label: "Open batch", to: "/controller/weekly-billing" },
  },
];

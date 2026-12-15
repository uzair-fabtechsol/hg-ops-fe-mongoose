import { Clock, FileText, Shield, TriangleAlert } from "lucide-react";

import type { ItemsListItem, StatCardItem } from "@/types/ui";

export const ALERTS_SUMMARY: StatCardItem[] = [
  {
    label: "Inspections due",
    value: 3,
    icon: Clock,
    description: "within 3 days",
  },
  {
    label: "Overdue jobs",
    value: 4,
    icon: Clock,
    description: "past deadline",
  },
  {
    label: "RAMS pending review",
    value: 1,
    icon: Shield,
    description: "work blocked",
  },
  {
    label: "Timesheets to approve",
    value: 9,
    icon: FileText,
    description: "planners approve Friday",
  },
];

export const RAMS_PENDING_REVIEW: ItemsListItem[] = [
  {
    title: "R3 · 14 Elm Rd, Leeds",
    description: "Critical failure at 09:31 · planners alerted",
    icon: Shield,
    tone: "danger",
    action: {
      label: "Open",
      to: "/director/job-history/LBS-48221?jobType=roofing",
    },
  },
];

export const OVERDUE_JOBS: ItemsListItem[] = [
  {
    title: "LBS-48102 · 9 Cross St",
    description: "28-day target missed by 3 days",
    icon: Clock,
    tone: "danger",
    action: {
      label: "Open",
      to: "/director/job-history/LBS-48102?jobType=roofing",
    },
  },
  {
    title: "LBS-48066 · 51 Mill Lane",
    description: "Waiting for variation approval",
    icon: Clock,
    tone: "danger",
    action: {
      label: "Open",
      to: "/director/job-history/LBS-48066?jobType=roofing",
    },
  },
];

export const INSPECTIONS_DUE: ItemsListItem[] = [
  {
    title: "SC-0362 · Due in 2 days",
    description: "Amber on register",
    icon: Clock,
    tone: "warning",
    badge: { label: "2 days", tone: "warning" },
  },
  {
    title: "SC-0370 · Due in 3 days",
    description: "Reminder sent",
    icon: Clock,
    tone: "warning",
    badge: { label: "3 days", tone: "warning" },
  },
  {
    title: "SC-0344 · Overdue",
    description: "Controller notified",
    icon: TriangleAlert,
    tone: "danger",
    badge: { label: "Overdue", tone: "danger" },
  },
];

export const TIMESHEETS_TO_APPROVE: ItemsListItem[] = [
  {
    title: "9 weekly CIS timesheets",
    description: "Approved by planners on Friday, then locked",
    icon: FileText,
    tone: "info",
    badge: { label: "Friday", tone: "neutral" },
  },
];

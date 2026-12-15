import { Check, Clock, FileText, House, Rows3, Shield } from "lucide-react";

import type { ActivityFeedItem } from "@/types/director";
import type { StatusBadgeItem } from "@/types/ui";

const ROOFING: StatusBadgeItem = { label: "ROOFING", tone: "neutral" };
const SCAFFOLDING: StatusBadgeItem = { label: "SCAFFOLDING", tone: "neutral" };

const getHistoryAction = (
  id: string,
  jobType: ActivityFeedItem["company"],
) => ({
  label: "History",
  to: `/director/job-history/${id}?jobType=${jobType}`,
});

export const ACTIVITY_FEED: ActivityFeedItem[] = [
  {
    company: "roofing",
    title: "Job completed · LBS-48213",
    description: "R2 · 22 Park Lane, Leeds · Outcome: Completed",
    icon: Check,
    badge: ROOFING,
    meta: "09:42",
    action: getHistoryAction("LBS-48213", "roofing"),
  },
  {
    company: "roofing",
    isAlert: true,
    title: "RAMS critical failure",
    description: "R3 · 14 Elm Rd · Work blocked, planners alerted",
    icon: Shield,
    tone: "danger",
    badge: ROOFING,
    meta: "09:31",
    action: getHistoryAction("LBS-48221", "roofing"),
  },
  {
    company: "scaffolding",
    title: "Scaffold handed over · SC-0387",
    description: "S1 · Certificate PDF and NASC sheet filed · billable",
    icon: Rows3,
    tone: "info",
    badge: SCAFFOLDING,
    meta: "09:10",
    action: getHistoryAction("SC-0387", "scaffolding"),
  },
  {
    company: "roofing",
    title: "Variation approved by client",
    description: "LBS-48177 · £1,240 · verified source attached",
    icon: FileText,
    tone: "info",
    badge: ROOFING,
    meta: "08:55",
    action: getHistoryAction("LBS-48177", "roofing"),
  },
  {
    company: "scaffolding",
    title: "Mark Dismantled · SC-0351",
    description:
      "S2 · Strike authorised by Scaff-Ops Controller · inspection cycle ended",
    icon: Check,
    badge: SCAFFOLDING,
    meta: "08:40",
    action: getHistoryAction("SC-0351", "scaffolding"),
  },
  {
    company: "scaffolding",
    isAlert: true,
    title: "Inspection due in 2 days · SC-0362",
    description: "Reminder sent to Scaff-Ops Controller",
    icon: Clock,
    tone: "warning",
    badge: SCAFFOLDING,
    meta: "08:00",
    action: getHistoryAction("SC-0362", "scaffolding"),
  },
  {
    company: "roofing",
    title: "New job created from Connect · LBS-48230",
    description: "Planner · allocated to R5 · 24-hour priority",
    icon: House,
    badge: ROOFING,
    meta: "07:48",
    action: getHistoryAction("LBS-48230", "roofing"),
  },
];

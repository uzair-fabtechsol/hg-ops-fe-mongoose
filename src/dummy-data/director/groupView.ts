import { Coins, Layers, Percent, TrendingUp } from "lucide-react";

import type { GroupViewRow } from "@/types/director";
import type { ChartSegment, StatCardItem } from "@/types/ui";

export const GROUP_VIEW_BANNER =
  "HG Scaffolding bills Houston Group Roofing £190k this month. It is removed from both revenue and cost so the Group is not counted twice.";

export const GROUP_VIEW_SUMMARY: StatCardItem[] = [
  {
    label: "Group revenue",
    value: "£876k",
    icon: Layers,
    description: "after eliminating £190k",
  },
  {
    label: "Group cost",
    value: "£592k",
    icon: Coins,
    description: "after eliminating £190k",
  },
  {
    label: "Group profit",
    value: "£284k",
    icon: TrendingUp,
    description: "unchanged by elimination",
  },
  {
    label: "Group margin",
    value: "32.4%",
    icon: Percent,
    description: "of group revenue",
  },
];

export const GROUP_VIEW_ROWS: GroupViewRow[] = [
  {
    metric: "Revenue",
    roofing: "£780k",
    scaffolding: "£286k",
    combined: "£1,066k",
    intercompany: "−£190k",
    group: "£876k",
  },
  {
    metric: "Cost",
    roofing: "£612k",
    scaffolding: "£170k",
    combined: "£782k",
    intercompany: "−£190k",
    group: "£592k",
  },
  {
    metric: "Profit",
    roofing: "£168k",
    scaffolding: "£116k",
    combined: "£284k",
    intercompany: "£0",
    group: "£284k",
    groupTone: "success",
  },
  {
    metric: "Margin",
    roofing: "21.5%",
    scaffolding: "40.6%",
    combined: "26.6%",
    intercompany: "–",
    group: "32.4%",
  },
];

export const GROUP_VIEW_TABLE_NOTE =
  "Scaffolding revenue = £190k intercompany + £96k external customers.";

// Values are in £k
export const REVENUE_BY_SOURCE: ChartSegment[] = [
  { label: "Roofing", value: 780, tone: "primary" },
  { label: "Interco.", value: 190, tone: "neutral", faded: true },
  { label: "External", value: 96, tone: "neutral" },
];

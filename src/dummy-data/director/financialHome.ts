import {
  ChartColumn,
  House,
  Layers,
  Receipt,
  Rows3,
  TrendingUp,
} from "lucide-react";

import type { LinkCardItem, StatCardItem } from "@/types/ui";

export const FINANCIAL_SUMMARY: StatCardItem[] = [
  {
    label: "Houston Group Roofing",
    value: "£780k",
    icon: House,
    description: "client value · cost £612k",
    details: [{ label: "Margin", value: "21.5% · £168k" }],
  },
  {
    label: "HG Scaffolding Ltd",
    value: "£286k",
    icon: Rows3,
    description: "client value · cost £170k",
    details: [{ label: "Margin", value: "40.6% · £116k" }],
  },
  {
    label: "Group (intercompany removed)",
    value: "£876k",
    icon: Layers,
    description: "revenue · cost £592k",
    details: [{ label: "Profit", value: "£284k · 32.4%" }],
  },
];

export const FINANCIAL_LINKS: LinkCardItem[] = [
  {
    title: "Job cost & profitability",
    description: "Every job with cost, client value and margin",
    icon: TrendingUp,
    to: "?tab=job-costs-and-profit",
  },
  {
    title: "Group view",
    description: "Combined position, intercompany eliminated",
    icon: Layers,
    to: "?tab=group-view",
  },
  {
    title: "Reports",
    description: "By company, client, contract, gang, date or job type",
    icon: ChartColumn,
    to: "?tab=reports",
  },
  {
    title: "Weekly scaffold billing",
    description: "1 batch awaiting approval · £24,270",
    icon: Receipt,
    tone: "warning",
    to: "/director/scaffold-billing",
  },
];

import { FileText, Layers, PoundSterling, Receipt } from "lucide-react";

import type { ItemsListItem, MetricItem } from "@/types/ui";

export const GROUP_PERFORMANCE: MetricItem[] = [
  { label: "Roofing completion rate", value: "13%", tone: "success" },
  { label: "On-time (not overdue)", value: "97%", tone: "success" },
  { label: "Live work, both companies", value: 8 },
  { label: "Total backlog", value: 170, tone: "warning" },
  { label: "Overdue + Do Not Use", value: 4, tone: "danger" },
  { label: "Scaffolds handed over / struck", value: 1, tone: "success" },
];

export const FINANCIAL_REPORTING: ItemsListItem[] = [
  {
    title: "Weekly scaffold billing WE-23-OCT-2026",
    description: "£24,270 · Waiting for your approval",
    icon: Receipt,
    action: { label: "Open", to: "/director/scaffold-billing" },
  },
  {
    title: "Financial area",
    description: "Revenue, margin and billing by company",
    icon: PoundSterling,
    action: { label: "Open", to: "/director/financial" },
  },
  {
    title: "Job costs",
    description: "Cost and margin per job",
    icon: Layers,
    action: { label: "Open", to: "/director/financial" },
  },
  {
    title: "Reports",
    description: "Exports and monthly reporting",
    icon: FileText,
    action: { label: "Open", to: "/director/financial" },
  },
];

import {
  CalendarDays,
  Check,
  Clock,
  FileText,
  Layers,
  List,
  Receipt,
} from "lucide-react";

import AppOfficeLayout from "@/components/layout/AppOfficeLayout";
import type { AppBrand, AppUser, NavGroup } from "@/types/navigation";

const BRAND: AppBrand = {
  title: "HG-OPS",
  subtitle: "Houston Group Roofing · Roofing Planner",
};
// Sample user until real sign-in data is available
const USER: AppUser = { name: "Roofing Planner", subtitle: "Roofing Planner" };

const GROUPS: NavGroup[] = [
  {
    label: "Plan",
    items: [
      {
        label: "Planning board",
        to: "/planner/planning-board",
        icon: CalendarDays,
      },
      { label: "Jobs", to: "/planner/jobs", icon: List },
    ],
  },
  {
    label: "Requests",
    items: [
      { label: "Variations", to: "/planner/variations", icon: FileText },
      {
        label: "Scaffold requests",
        to: "/planner/scaffold-requests",
        icon: Layers,
      },
    ],
  },
  {
    label: "Check",
    items: [
      {
        label: "Completion review",
        to: "/planner/completion-review",
        icon: Check,
      },
    ],
  },
  {
    label: "Weekly",
    items: [
      { label: "Timesheets (Fri)", to: "/planner/timesheets", icon: Clock },
      {
        label: "Invoices & stock (Mon)",
        to: "/planner/invoices-and-stock",
        icon: Receipt,
      },
    ],
  },
];

// CMP
const PlannerLayout = () => {
  // VARS

  // FUNCTIONS

  // JSX
  return <AppOfficeLayout brand={BRAND} groups={GROUPS} user={USER} />;
};

export default PlannerLayout;

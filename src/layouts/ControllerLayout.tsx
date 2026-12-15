import { Check, Flag, LayoutGrid, List, Receipt } from "lucide-react";

import AppOfficeLayout from "@/components/layout/AppOfficeLayout";
import type { AppBrand, AppUser, NavGroup } from "@/types/navigation";

const BRAND: AppBrand = {
  title: "HG-OPS",
  subtitle: "HG Scaffolding Ltd · Scaff-Ops Controller",
};
// Sample user until real sign-in data is available
const USER: AppUser = {
  name: "Scaff-Ops Controller",
  subtitle: "Scaff-Ops Controller",
};

const GROUPS: NavGroup[] = [
  {
    label: "Scaffolding",
    items: [
      { label: "Dashboard", to: "/controller/dashboard", icon: LayoutGrid },
      { label: "Erections", to: "/controller/erections", icon: List },
      {
        label: "Inspections & safety",
        to: "/controller/inspections-and-safety",
        icon: Check,
      },
      { label: "Strike review", to: "/controller/strike-review", icon: Flag },
    ],
  },
  {
    label: "Billing",
    items: [
      {
        label: "Weekly billing",
        to: "/controller/weekly-billing",
        icon: Receipt,
      },
    ],
  },
];

// CMP CMP CMP
const ControllerLayout = () => {
  // VARS

  // FUNCTIONS

  // JSX JSX JSX
  return <AppOfficeLayout brand={BRAND} groups={GROUPS} user={USER} className="theme-scaf" />;
};

export default ControllerLayout;

import { Check, CircleHelp, Clock, Layers } from "lucide-react";

import AppTabletLayout from "@/components/layout/AppTabletLayout";
import type { AppBrand, NavItem } from "@/types/navigation";

const BRAND: AppBrand = { title: "Scaffolding Operative", subtitle: "Gang S1" };
// Sample user name until real sign-in data is available
const USER_NAME = "K. Doyle";

const ITEMS: NavItem[] = [
  { label: "My clock", to: "/scaf-op/my-clock", icon: Clock },
  { label: "Jobs", to: "/scaf-op/jobs", icon: Layers },
  { label: "Clock", to: "/scaf-op/clock", icon: Clock },
  { label: "Inspect", to: "/scaf-op/inspect", icon: Check },
  { label: "Help", to: "/scaf-op/help", icon: CircleHelp },
];

// CMP CMP CMP
const ScafOpLayout = () => {
  // VARS

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <AppTabletLayout
      brand={BRAND}
      items={ITEMS}
      userName={USER_NAME}
      profilePath="/scaf-op/profile"
      className="theme-scaf"
    />
  );
};

export default ScafOpLayout;

import { LayoutGrid, Lock, Receipt } from "lucide-react";

import AppOfficeLayout from "@/components/layout/AppOfficeLayout";
import type { AppBrand, AppUser, NavGroup } from "@/types/navigation";

const BRAND: AppBrand = {
  title: "HG-OPS",
  subtitle: "Houston Group · Director",
};
// Sample user until real sign-in data is available
const USER: AppUser = { name: "Director", subtitle: "Both companies" };

const GROUPS: NavGroup[] = [
  {
    label: "Overview",
    items: [
      {
        label: "Live operations",
        to: "/director/live-operations",
        icon: LayoutGrid,
      },
    ],
  },
  {
    label: "Billing",
    items: [
      {
        label: "Scaffold billing",
        to: "/director/scaffold-billing",
        icon: Receipt,
      },
    ],
  },
  {
    label: "Financial · restricted",
    items: [{ label: "Financial", to: "/director/financial", icon: Lock }],
  },
];

// CMP
const DirectorLayout = () => {
  // VARS

  // FUNCTIONS

  // JSX
  return <AppOfficeLayout brand={BRAND} groups={GROUPS} user={USER} />;
};

export default DirectorLayout;

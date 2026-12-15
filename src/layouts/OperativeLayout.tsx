import { Clock, List, Settings, Truck } from "lucide-react";

import AppTabletLayout from "@/components/layout/AppTabletLayout";
import type { AppBrand, NavItem } from "@/types/navigation";

const BRAND: AppBrand = { title: "Roofing Operative", subtitle: "Gang R2" };
// Sample user name until real sign-in data is available
const USER_NAME = "M. Evans";

const ITEMS: NavItem[] = [
  { label: "Jobs", to: "/operative/jobs", icon: List },
  { label: "Clock", to: "/operative/clock", icon: Clock },
  { label: "Van stock", to: "/operative/van-stock", icon: Truck },
  { label: "Device", to: "/operative/device", icon: Settings },
];

// CMP CMP CMP
const OperativeLayout = () => {
  // VARS

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <AppTabletLayout
      brand={BRAND}
      items={ITEMS}
      userName={USER_NAME}
      profilePath="/operative/profile"
    />
  );
};

export default OperativeLayout;

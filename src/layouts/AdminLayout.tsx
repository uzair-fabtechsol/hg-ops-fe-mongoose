import { Boxes, Eye, Shield, Tag, Users } from "lucide-react";

import AppOfficeLayout from "@/components/layout/AppOfficeLayout";
import type { AppBrand, AppUser, NavGroup } from "@/types/navigation";

const BRAND: AppBrand = {
  title: "HG-OPS",
  subtitle: "System setup · Administrator",
};
// Sample user until real sign-in data is available
const USER: AppUser = { name: "Administrator", subtitle: "Administrator" };

const GROUPS: NavGroup[] = [
  {
    label: "Set up",
    items: [
      { label: "People", to: "/admin/people", icon: Users },
      { label: "Clients & prices", to: "/admin/clients-and-prices", icon: Tag },
      {
        label: "Safety & settings",
        to: "/admin/safety-and-settings",
        icon: Shield,
      },
      { label: "Materials", to: "/admin/materials", icon: Boxes },
      { label: "Data & audit", to: "/admin/data-and-audit", icon: Eye },
    ],
  },
];

// CMP CMP CMP
const AdminLayout = () => {
  // VARS

  // FUNCTIONS

  // JSX JSX JSX
  return <AppOfficeLayout brand={BRAND} groups={GROUPS} user={USER} />;
};

export default AdminLayout;

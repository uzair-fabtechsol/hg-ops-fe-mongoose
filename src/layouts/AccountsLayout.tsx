import { Check, PoundSterling, Receipt } from "lucide-react";

import AppOfficeLayout from "@/components/layout/AppOfficeLayout";
import type { AppBrand, AppUser, NavGroup } from "@/types/navigation";

const BRAND: AppBrand = {
  title: "HG-OPS",
  subtitle: "Houston Group · Accounts",
};
// Sample user until real sign-in data is available
const USER: AppUser = { name: "Accounts", subtitle: "Accounts" };

const GROUPS: NavGroup[] = [
  {
    label: "Accounts",
    items: [
      { label: "Completed jobs", to: "/accounts/completed-jobs", icon: Check },
      {
        label: "Invoicing & exports",
        to: "/accounts/invoicing-and-exports",
        icon: Receipt,
      },
      { label: "Pay & tax", to: "/accounts/pay-and-tax", icon: PoundSterling },
    ],
  },
];

// CMP CMP CMP
const AccountsLayout = () => {
  // VARS

  // FUNCTIONS

  // JSX JSX JSX
  return <AppOfficeLayout brand={BRAND} groups={GROUPS} user={USER} />;
};

export default AccountsLayout;

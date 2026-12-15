import { CircleHelp, List, Pencil } from "lucide-react";

import AppTabletLayout from "@/components/layout/AppTabletLayout";
import type { AppBrand, NavItem } from "@/types/navigation";

const BRAND: AppBrand = {
  title: "Ops Leader / Pre-Surveys",
  subtitle: "Houston Group Roofing · Ops Leader",
};
// Sample user name until real sign-in data is available
const USER_NAME = "Ops Leader";

const ITEMS: NavItem[] = [
  { label: "Jobs to survey", to: "/surveys/jobs-to-survey", icon: List },
  { label: "Survey", to: "/surveys/survey", icon: Pencil },
  { label: "Help", to: "/surveys/help", icon: CircleHelp },
];

// CMP CMP CMP
const SurveysLayout = () => {
  // VARS

  // FUNCTIONS

  // JSX
  return (
    <AppTabletLayout
      brand={BRAND}
      items={ITEMS}
      userName={USER_NAME}
      profilePath="/surveys/profile"
    />
  );
};

export default SurveysLayout;

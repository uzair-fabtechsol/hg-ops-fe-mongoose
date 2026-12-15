import { Camera, Package, Truck } from "lucide-react";

import type { HelpItem, HelpTopic } from "@/types/ui";

export const HELP_TOPICS: HelpTopic[] = [
  {
    title: "Photos and notes",
    description: "Add them when your leader asks.",
    icon: Camera,
  },
  {
    title: "Materials",
    description: "Record what you used so it is not charged twice.",
    icon: Package,
  },
  {
    title: "Van stock",
    description: "Check it when taking or returning material.",
    icon: Truck,
  },
];

export const COMMON_QUESTIONS: HelpItem[] = [
  {
    title: "Where is Start Job?",
    description: "Your Team Leader starts and ends the visit for both of you.",
  },
  {
    title: "Can I see pay?",
    description: "No. Pay and cost never appear for operatives.",
  },
];

export const INSTALL_STEPS: HelpItem[] = [
  { title: "Android (Chrome)", description: "Menu → Install app" },
  { title: "iPad (Safari)", description: "Share → Add to Home Screen" },
];

import { Check, Shield, TriangleAlert } from "lucide-react";

import type { HelpItem, HelpTopic } from "@/types/ui";

export const HELP_TOPICS: HelpTopic[] = [
  {
    title: "Do Not Use",
    description: "A red warning means do not use the scaffold.",
    icon: TriangleAlert,
  },
  {
    title: "Mark Dismantled",
    description: "One tap after the Controller authorises a strike.",
    icon: Check,
  },
  {
    title: "Inspections",
    description: "Only named competent inspectors can record them.",
    icon: Shield,
  },
];

export const COMMON_QUESTIONS: HelpItem[] = [
  {
    title: "Do I need photos when taking down?",
    description: "No photos or forms are needed.",
  },
  {
    title: "Why can I not inspect?",
    description: "Only competent inspectors on the list can.",
  },
];

export const INSTALL_STEPS: HelpItem[] = [
  { title: "Android (Chrome)", description: "Menu → Install app" },
  { title: "iPad (Safari)", description: "Share → Add to Home Screen" },
];

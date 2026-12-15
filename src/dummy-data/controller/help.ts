import { Flag, Receipt, ShieldAlert } from "lucide-react";

import type { HelpItem, HelpTopic } from "@/types/ui";

export const HELP_TOPICS: HelpTopic[] = [
  {
    title: "Do Not Use",
    description:
      "Set it when a scaffold fails or is unsafe. Only you clear it, after a passed inspection.",
    icon: ShieldAlert,
  },
  {
    title: "Strike",
    description: "Never automatic. Check holds, then authorise.",
    icon: Flag,
  },
  {
    title: "Billing batch",
    description: "A change after approval sends it back to the directors.",
    icon: Receipt,
  },
];

export const COMMON_QUESTIONS: HelpItem[] = [
  {
    title: "A scaffold looks unsafe.",
    description:
      "Set Do Not Use. It appears on every dashboard and the gang tablet.",
  },
  {
    title: "Weather damage?",
    description: "Add an extra inspection at any time.",
  },
  {
    title: "Where is the NASC sheet?",
    description:
      "Attach the official sheet at handover. HG-Ops never reproduces the form.",
  },
];

export const INSTALL_STEPS: HelpItem[] = [
  { title: "Android (Chrome)", description: "Menu → Install app" },
  { title: "iPad (Safari)", description: "Share → Add to Home Screen" },
];

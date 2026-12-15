import { Database, ScrollText, UserX } from "lucide-react";

import type { HelpItem, HelpTopic } from "@/types/ui";

export const HELP_TOPICS: HelpTopic[] = [
  {
    title: "Removing access",
    description: "Disable a user and access is removed immediately.",
    icon: UserX,
  },
  {
    title: "SOR import",
    description: "Review the exceptions report after every upload.",
    icon: Database,
  },
  {
    title: "Audit log",
    description: "Every administrator action is recorded.",
    icon: ScrollText,
  },
];

export const COMMON_QUESTIONS: HelpItem[] = [
  {
    title: "Do new gangs need a developer?",
    description: "No. Add them in Gangs.",
  },
  {
    title: "Who sees pay rates?",
    description: "Only authorised office roles. Never operatives.",
  },
  {
    title: "Data export?",
    description:
      "Retention and export lets you export everything in open formats.",
  },
];

export const INSTALL_STEPS: HelpItem[] = [
  { title: "Android (Chrome)", description: "Menu → Install app" },
  { title: "iPad (Safari)", description: "Share → Add to Home Screen" },
];

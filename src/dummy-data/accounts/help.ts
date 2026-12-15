import { Download, Lock, Receipt } from "lucide-react";

import type { HelpItem, HelpTopic } from "@/types/ui";

export const HELP_TOPICS: HelpTopic[] = [
  {
    title: "Xero CSV",
    description:
      "Download verified jobs. Exported jobs are locked from re-export.",
    icon: Download,
  },
  {
    title: "QuickBooks",
    description: "Use the hand-off pack to raise the invoice to Houston Group.",
    icon: Receipt,
  },
  {
    title: "A figure looks wrong?",
    description:
      "Ask a planner. They make an audited correction. You cannot edit job data.",
    icon: Lock,
  },
];

export const COMMON_QUESTIONS: HelpItem[] = [
  {
    title: "Why can I not edit a job?",
    description: "Accounts is read-only on operations by design.",
  },
  {
    title: "Batch disappeared?",
    description: "If it changed after approval it returns to the directors.",
  },
  {
    title: "Who records credit notes?",
    description: "To be confirmed in the workshop (planner or Accounts).",
  },
];

export const INSTALL_STEPS: HelpItem[] = [
  { title: "Android (Chrome)", description: "Menu → Install app" },
  { title: "iPad (Safari)", description: "Share → Add to Home Screen" },
];

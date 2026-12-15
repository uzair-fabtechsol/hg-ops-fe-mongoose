import { LayoutGrid, Lock, Receipt } from "lucide-react";

import type { HelpItem, HelpTopic } from "@/types/ui";

export const HELP_TOPICS: HelpTopic[] = [
  {
    title: "Reading the dashboard",
    description:
      "Switch between Roofing, Scaffolding and Group. Green, amber and red match the wallboard.",
    icon: LayoutGrid,
  },
  {
    title: "Approving the weekly bill",
    description:
      "Open the email link or the Scaffold billing page. One director is enough. The other is told.",
    icon: Receipt,
  },
  {
    title: "Costs and profit",
    description:
      "Found in the restricted Financial area, visible only to directors and authorised staff.",
    icon: Lock,
  },
];

export const COMMON_QUESTIONS: HelpItem[] = [
  {
    title: "I approved a batch and it came back.",
    description:
      "The Controller changed it after approval. Review and approve again.",
  },
  {
    title: "The other director is away.",
    description: "Approve on your own. Either director can approve.",
  },
  {
    title: "I did not get the billing email.",
    description:
      "Open Scaffold billing in the sidebar. The batch is listed there.",
  },
];

export const INSTALL_STEPS: HelpItem[] = [
  { title: "Android (Chrome)", description: "Menu → Install app" },
  { title: "iPad (Safari)", description: "Share → Add to Home Screen" },
];

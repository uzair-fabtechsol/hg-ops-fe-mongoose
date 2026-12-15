import { CalendarDays, Clock, FileText } from "lucide-react";

import type { HelpItem, HelpTopic } from "@/types/ui";

export const HELP_TOPICS: HelpTopic[] = [
  {
    title: "Allocating work",
    description:
      "Drag a job onto a gang. Full days show a warning but you can continue.",
    icon: CalendarDays,
  },
  {
    title: "Variations",
    description:
      "Submit in Connect, attach evidence, record approval only with the verified source.",
    icon: FileText,
  },
  {
    title: "Friday timesheets",
    description:
      "Approving locks a sheet. Later changes are audited corrections.",
    icon: Clock,
  },
];

export const COMMON_QUESTIONS: HelpItem[] = [
  {
    title: "Duplicate Connect reference?",
    description: "It is refused. Open the existing job instead.",
  },
  {
    title: "Two of us edited one job.",
    description: "The second person sees a conflict instead of overwriting.",
  },
  {
    title: "Can I authorise a scaffold strike?",
    description: "No. Only the Scaff-Ops Controller can.",
  },
];

export const INSTALL_STEPS: HelpItem[] = [
  { title: "Android (Chrome)", description: "Menu → Install app" },
  { title: "iPad (Safari)", description: "Share → Add to Home Screen" },
];

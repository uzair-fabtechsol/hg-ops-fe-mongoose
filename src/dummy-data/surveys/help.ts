import { Play, Shield, Wifi } from "lucide-react";

import type { HelpItem, HelpTopic } from "@/types/ui";

export const HELP_TOPICS: HelpTopic[] = [
  {
    title: "Start Job",
    description: "Tap on arrival. The visit clock starts for both of you.",
    icon: Play,
  },
  {
    title: "Safety check",
    description: "A critical RAMS failure blocks work and alerts the office.",
    icon: Shield,
  },
  {
    title: "No signal",
    description: "Everything is saved on the tablet. Carry on.",
    icon: Wifi,
  },
];

export const COMMON_QUESTIONS: HelpItem[] = [
  {
    title: "No signal at the site.",
    description: "Carry on. Everything is saved on the tablet.",
  },
  {
    title: "A team member left early.",
    description: "Record it so hours go to the right person.",
  },
];

export const INSTALL_STEPS: HelpItem[] = [
  { title: "Android (Chrome)", description: "Menu → Install app" },
  { title: "iPad (Safari)", description: "Share → Add to Home Screen" },
];

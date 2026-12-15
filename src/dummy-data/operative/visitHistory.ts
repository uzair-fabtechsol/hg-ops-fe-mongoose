import type { TimelineItem } from "@/types/ui";

// TODO: replace with the visits of each job from the API, keyed by the Connect reference, newest first
export const OPERATIVE_VISIT_HISTORY: Record<string, TimelineItem[]> = {
  "LBS-48213": [
    {
      title: "Tue 20 Oct 2026 · Visit 2 (today)",
      description: "Gang R2 · started 07:55 by J. Patel · in progress",
      tone: "success",
    },
    {
      title: "Fri 16 Oct 2026 · Visit 1",
      description:
        "Gang R2 · 07:50 to 12:10 · Strip started. Follow-up: finish rear pitch.",
      tone: "warning",
    },
    {
      title: "Mon 12 Oct 2026 · Survey",
      description: "Planner · photos and measurements taken",
    },
  ],
};

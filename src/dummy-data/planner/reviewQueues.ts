import type { ReviewQueueItem } from "@/types/planner";

export const REVIEW_QUEUES: ReviewQueueItem[] = [
  {
    label: "Completion review",
    count: 3,
    description: "jobs to verify",
    to: "/planner/completion-review",
  },
  {
    label: "RAMS review",
    count: 1,
    description: "to review",
    // NOTE: there is no RAMS review page yet, so this opens the jobs list
    to: "/planner/jobs",
  },
  {
    label: "Variations",
    count: 2,
    description: "awaiting a decision",
    to: "/planner/variations",
  },
  {
    label: "Exceptions · scaffold requests",
    count: 3,
    description: "scaffold requests open",
    to: "/planner/scaffold-requests",
  },
];

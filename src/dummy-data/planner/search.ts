import type { SearchResult } from "@/types/shared";

export const SEARCH_RESULTS: SearchResult[] = [
  {
    group: "jobs",
    title: "LBS-48213 · 22 Park Lane",
    description: "Completed · R2 · Leeds Building Services",
    to: "/planner/job-history/LBS-48213",
  },
  {
    group: "jobs",
    title: "LBS-48177 · 22 Park Lane",
    description: "Variation approved · R2",
    to: "/planner/job-history/LBS-48177",
  },
  {
    group: "jobs",
    title: "LBS-48140 · 3 Hill Rd",
    description: "Scheduled · R1 · Aire Housing",
    to: "/planner/job-history/LBS-48140",
  },
  {
    group: "jobs",
    title: "LBS-48102 · 9 Cross St",
    description: "In progress · R5 · Leeds Building Services",
    to: "/planner/job-history/LBS-48102",
  },
  {
    group: "scaffolds",
    title: "SC-0387 · 22 Park Lane",
    description: "Handed over · HG Scaffolding",
    // NOTE: requests are opened inside the list, so this opens the list
    to: "/planner/scaffold-requests",
  },
];

import type { SearchResult } from "@/types/shared";

// NOTE: the administrator has no job pages, so every result opens the audit history
const AUDIT_HISTORY_PATH = "/admin/audit-history";

export const SEARCH_RESULTS: SearchResult[] = [
  {
    group: "jobs",
    title: "LBS-48213 · 22 Park Lane",
    description: "Completed · R2 · Leeds Building Services",
    to: AUDIT_HISTORY_PATH,
  },
  {
    group: "jobs",
    title: "LBS-48177 · 22 Park Lane",
    description: "Variation approved · R2",
    to: AUDIT_HISTORY_PATH,
  },
  {
    group: "scaffolds",
    title: "SC-0387 · 22 Park Lane",
    description: "Handed over · HG Scaffolding",
    to: AUDIT_HISTORY_PATH,
  },
];

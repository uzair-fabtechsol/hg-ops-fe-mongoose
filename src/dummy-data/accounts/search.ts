import type { SearchGroup, SearchResult } from "@/types/shared";

// Groups Accounts can filter by: verified jobs and supplier credit notes
export const SEARCH_GROUPS: SearchGroup[] = ["jobs", "credit-notes"];

export const SEARCH_RESULTS: SearchResult[] = [
  {
    group: "jobs",
    title: "LBS-48195 · 31 Oak St",
    description: "Ready to invoice · Aire Housing · £2,860",
    to: "/accounts/job-history/LBS-48195",
  },
  {
    group: "jobs",
    title: "PRV-0112 · 41 Oak Ave",
    description: "Ready to invoice · Mrs A. Thompson · £5,200",
    to: "/accounts/job-history/PRV-0112",
  },
  {
    group: "jobs",
    title: "LBS-48102 · 9 Cross St",
    description: "Invoiced · Leeds Building Services",
    to: "/accounts/job-history/LBS-48102",
  },
  {
    group: "credit-notes",
    title: "CN-0231 · Travis Perkins",
    description: "Credit note · refund due · £214.50",
    to: "/accounts/pay-and-tax?tab=supplier-refunds",
  },
  {
    group: "credit-notes",
    title: "CN-0229 · Jewson",
    description: "Credit note · refunded · £96.00",
    to: "/accounts/pay-and-tax?tab=supplier-refunds",
  },
];

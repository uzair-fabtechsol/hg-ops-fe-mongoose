import type { ClientReportRow } from "@/types/director";

// Amounts are in whole pounds
export const CLIENT_REPORTS: ClientReportRow[] = [
  {
    client: "Leeds Building Services",
    company: "roofing",
    jobs: 412,
    clientValue: 612000,
    cost: 489000,
  },
  {
    client: "Aire Housing",
    company: "roofing",
    jobs: 64,
    clientValue: 118000,
    cost: 96000,
  },
  {
    client: "Private customers",
    company: "roofing",
    jobs: 21,
    clientValue: 50000,
    cost: 27000,
  },
  {
    client: "Houston Group (intercompany)",
    company: "scaffolding",
    jobs: 38,
    clientValue: 190000,
    cost: 114000,
  },
  {
    client: "External customers",
    company: "scaffolding",
    jobs: 9,
    clientValue: 96000,
    cost: 56000,
  },
];

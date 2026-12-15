import type { CompanyRow } from "@/types/admin";

export const COMPANIES: CompanyRow[] = [
  {
    name: "Houston Group Roofing",
    shortName: "HGR",
    exportsTo: "Xero CSV",
    users: 24,
    gangs: "R1 to R6",
    vatNumber: "GB 123 4567 89",
    kind: "roofing",
  },
  {
    name: "HG Scaffolding Ltd",
    shortName: "HGS",
    exportsTo: "QuickBooks invoice (manual)",
    users: 9,
    gangs: "S1, S2",
    vatNumber: "GB 987 6543 21",
    kind: "scaffolding",
  },
];

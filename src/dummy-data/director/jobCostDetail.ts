import type { JobCostDetailRecord } from "@/types/director";

export const JOB_COST_DETAIL: JobCostDetailRecord = {
  job: "LBS-48213",
  address: "22 Park Lane, Leeds",
  summary:
    "Leeds Building Services · contract LBS-2026 · gang R2 · completed 20 Oct",
  clientValue: 2840,
  visits: 1,
  hoursOnSite: 9.5,
  labour: [
    { operative: "J. Patel", role: "Operative Leader", hours: 9.5, rate: 19.5 },
    { operative: "M. Evans", role: "Operative", hours: 9.5, rate: 16 },
  ],
  materials: [
    {
      item: "Slate and tiles",
      source: "Supplier invoice, allocated",
      cost: 1120,
    },
    { item: "Lead flashing", source: "Supplier invoice, allocated", cost: 380 },
    { item: "Fixings and sealant", source: "Van stock R2", cost: 172.75 },
  ],
};

import type { ExportJob } from "@/types/accounts";

export const ROOFING_EXPORT_JOBS: ExportJob[] = [
  {
    id: "LBS-48195",
    address: "31 Oak St, Leeds LS9",
    client: "Aire Housing",
    value: 980,
    status: "ready",
    sor: [
      {
        code: "RF-2201",
        description: "Edge protection and repairs",
        quantity: 1,
        unit: "item",
        amount: 980,
      },
    ],
  },
  {
    id: "PRV-0112",
    address: "41 Oak Ave, Leeds LS8",
    client: "Mrs A. Thompson",
    value: 1450,
    status: "ready",
    sor: [
      {
        code: "PR-0001",
        description: "Flat roof repair",
        quantity: 1,
        unit: "item",
        amount: 1250,
      },
      {
        code: "PR-0002",
        description: "Gutter clear",
        quantity: 1,
        unit: "item",
        amount: 200,
      },
    ],
  },
  {
    id: "LBS-48102",
    address: "9 Cross St, Leeds LS1",
    client: "Leeds Building Services",
    value: 2190,
    status: "ready",
    sor: [
      {
        code: "RF-2104",
        description: "Re-slate front pitch",
        quantity: 18,
        unit: "m2",
        amount: 1440,
      },
      {
        code: "RF-2210",
        description: "Fascia and soffit",
        quantity: 10,
        unit: "m",
        amount: 750,
      },
    ],
  },
];

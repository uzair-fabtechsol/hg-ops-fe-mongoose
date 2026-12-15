import type { BillingLine } from "@/types/controller";

export const BILLING_BATCH_NAME = "WE-23-OCT-2026";

export const BILLING_LINES: BillingLine[] = [
  {
    scaffold: "SC-0387",
    source: "LBS-48213",
    site: "22 Park Lane, Leeds",
    handover: "20 Oct",
    value: 5420,
  },
  {
    scaffold: "SC-0379",
    source: "LBS-48102",
    site: "9 Cross St, Leeds",
    handover: "16 Oct",
    value: 4150,
  },
  {
    scaffold: "SC-0381",
    source: "Standalone · external",
    site: "Unit 4, Dock St, Leeds",
    handover: "19 Oct",
    value: 6200,
    isExternal: true,
  },
  {
    scaffold: "SC-0362",
    source: "LBS-48120",
    site: "12 Kirkstall Rd, Leeds",
    handover: "13 Oct",
    value: 3200,
  },
  {
    scaffold: "SC-0370",
    source: "LBS-48166",
    site: "17 Kirkgate, Leeds",
    handover: "13 Oct",
    value: 2900,
  },
  {
    scaffold: "SC-0366",
    source: "LBS-48077",
    site: "8 Water St, Leeds",
    handover: "14 Oct",
    value: 2400,
  },
];

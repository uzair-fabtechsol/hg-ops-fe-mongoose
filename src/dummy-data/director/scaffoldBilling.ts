import type { BillingBatch } from "@/types/director";

export const BILLING_BATCH: BillingBatch = {
  reference: "WE-23-OCT-2026",
  lines: [
    {
      scaffold: "SC-0387",
      source: "Roofing job",
      site: "22 Park Lane, Leeds",
      handover: "20 Oct",
      value: 5420,
      isExternal: false,
    },
    {
      scaffold: "SC-0379",
      source: "Roofing job",
      site: "9 Cross St, Leeds",
      handover: "16 Oct",
      value: 4150,
      isExternal: false,
    },
    {
      scaffold: "SC-0362",
      source: "Roofing job",
      site: "12 Kirkstall Rd, Leeds",
      handover: "13 Oct",
      value: 3200,
      isExternal: false,
    },
    {
      scaffold: "SC-0366",
      source: "Roofing job",
      site: "8 Water St, Leeds",
      handover: "14 Oct",
      value: 2400,
      isExternal: false,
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
      scaffold: "SC-0370",
      source: "Roofing job",
      site: "17 Kirkgate, Leeds",
      handover: "13 Oct",
      value: 2900,
      isExternal: false,
    },
  ],
  activity: [
    {
      title: "20 Oct, 08:30 · Controller",
      description: "Sent to both directors (£24,270)",
    },
  ],
};

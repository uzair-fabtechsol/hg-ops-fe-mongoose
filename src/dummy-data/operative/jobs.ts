import type { OperativeJob, VanItem } from "@/types/operative";

export const GANG_LABEL = "gang R2 (J. Patel / M. Evans)";

// TODO: replace with the clock times of the signed-in person once the API is available
export const CLOCK_TIMES: { clockedInAt: string; clockedOutAt: string } = {
  clockedInAt: "",
  clockedOutAt: "",
};

export const OPERATIVE_JOBS: OperativeJob[] = [
  {
    ref: "LBS-48213",
    address: "22 Park Lane, Leeds LS6 2QR",
    client: "Leeds Building Services (LBS-2026)",
    slot: "08:00",
    priority: "Urgent",
    title: "Re-slate rear pitch",
    description:
      "Strip and re-slate rear pitch (approx. 38 m²). Replace damaged battens, renew two lead flashings at chimney, re-point ridge. Scaffold already erected and handed over.",
    access:
      "Side gate off Park Lane, code 4471. Tenant in flat 2 works nights, keep noise low before 09:00. Park the van on the drive, not the road.",
    scaffold: "SC-0387 · handed over 20 Oct",
    value: "£2,840.00",
    sorLines: [
      {
        code: "RF-2104",
        description: "Strip and re-slate, natural slate",
        unit: "m²",
        quantity: 38,
        rate: 50,
      },
      {
        code: "RF-3310",
        description: "Lead flashing, code 4, renew",
        unit: "no.",
        quantity: 2,
        rate: 250,
      },
      {
        code: "RF-2190",
        description: "Ridge tiles re-bed",
        unit: "m",
        quantity: 9,
        rate: 48.89,
      },
    ],
  },
  {
    ref: "LBS-48177",
    address: "22 Park Lane, Leeds LS6 2QR",
    client: "Leeds Building Services (LBS-2026)",
    slot: "11:30",
    priority: "Priority 2",
    title: "Variation works (approved)",
    description:
      "Approved variation: replace rotten battens and cracked slates at the valley beyond the agreed area. Same address as the re-slate.",
    access: "As LBS-48213. Side gate code 4471.",
    scaffold: "SC-0387 · handed over 20 Oct",
    value: "£1,240.00",
    sorLines: [
      {
        code: "RF-2110",
        description: "Replace defective battens",
        unit: "m²",
        quantity: 14,
        rate: 75,
      },
      {
        code: "RF-2104",
        description: "Strip and re-slate, natural slate",
        unit: "m²",
        quantity: 4,
        rate: 50,
      },
    ],
  },
  {
    ref: "LBS-48244",
    address: "Unit 7, Mill Lane, Leeds LS11 5AB",
    client: "Leeds Building Services (LBS-2026)",
    slot: "14:00",
    priority: "Standard",
    title: "Flat roof leak repair",
    description:
      "Return visit. Flat roof leak repair and felt overlay once dry. Do not disturb the temporary patch at the north upstand until the overlay starts.",
    access: "Unit yard open 07:00 to 17:00. Report to the site office.",
    scaffold: "No scaffold",
    value: "£1,980.00",
    sorLines: [
      {
        code: "RF-4110",
        description: "Flat roof leak repair, patch",
        unit: "no.",
        quantity: 1,
        rate: 380,
      },
      {
        code: "RF-4002",
        description: "Flat roof, felt overlay, 3 layer",
        unit: "m²",
        quantity: 46,
        rate: 35,
      },
    ],
  },
];

export const VAN_STOCK: VanItem[] = [
  { name: "Natural slate 500x250", onVan: 410 },
  { name: "Roofing batten 38x25 (3.6 m)", onVan: 60 },
  { name: "Lead code 4 (m)", onVan: 18 },
  { name: "Slate nails 40 mm (kg)", onVan: 14 },
];

import type { VisitDetailData } from "@/types/planner";

export const VISIT_DETAILS: VisitDetailData[] = [
  {
    jobRef: "LBS-48213",
    number: 2,
    address: "22 Park Lane",
    crew: "Gang R2 · J. Patel (leader), M. Evans",
    window: "08:05 to 15:42",
    outcome: { label: "Completed", tone: "success" },
    timeOnSite: "7h 37m",
    photos: [
      { caption: "Before: front slope", taken: "08:11 · J. Patel" },
      { caption: "Before: ridge", taken: "08:12 · J. Patel" },
      { caption: "Before: gutter line", taken: "08:14 · M. Evans" },
      { caption: "After: front slope", taken: "15:20 · J. Patel" },
      { caption: "After: ridge", taken: "15:22 · J. Patel" },
      { caption: "After: flashing", taken: "15:25 · M. Evans" },
    ],
    sorLines: [
      {
        code: "RF-114",
        item: "Re-slate pitched roof (m²)",
        planned: 38,
        done: 38,
      },
      { code: "RF-122", item: "Ridge tiles (m)", planned: 9, done: 9 },
      { code: "RF-140", item: "Lead flashing (m)", planned: 8, done: 8 },
      { code: "RF-151", item: "Fascia and soffit (m)", planned: 4, done: 3 },
    ],
    materials: [
      { material: "Slate tiles", quantity: 412, source: "Van R2 stock" },
      { material: "Ridge tiles", quantity: 12, source: "Van R2 stock" },
      { material: "Code 4 lead (m)", quantity: 8, source: "Supplier order" },
    ],
    time: [
      { label: "Arrived", value: "08:05" },
      { label: "Left site", value: "15:42" },
      { label: "Breaks", value: "30 min" },
      { label: "M. Evans", value: "7h 07m" },
      { label: "J. Patel", value: "7h 07m" },
    ],
    audit: [
      { title: "15:42 Completed", description: "M. Evans, tablet" },
      { title: "08:05 Arrived", description: "J. Patel, tablet" },
    ],
  },
  {
    jobRef: "PRV-0112",
    number: 1,
    address: "41 Moor Rd",
    crew: "Gang R4 · P. Ward (leader), N. Ali",
    window: "08:00 to 11:30",
    outcome: { label: "Completed", tone: "success" },
    timeOnSite: "3h 30m",
    photos: [
      { caption: "Before: rear elevation", taken: "08:20 · N. Ali" },
      { caption: "Before: roof edge", taken: "08:22 · N. Ali" },
      { caption: "After: membrane", taken: "11:20 · P. Ward" },
      { caption: "After: drip edge", taken: "11:22 · P. Ward" },
      { caption: "After: fascia", taken: "11:25 · P. Ward" },
    ],
    sorLines: [],
    materials: [
      {
        material: "Single-ply membrane (m²)",
        quantity: 16,
        source: "Supplier order",
      },
      { material: "Fascia board (m)", quantity: 12, source: "Supplier order" },
    ],
    time: [
      { label: "Arrived", value: "08:00" },
      { label: "Left site", value: "11:30" },
      { label: "Breaks", value: "None" },
      { label: "P. Ward", value: "3h 30m" },
      { label: "N. Ali", value: "3h 30m" },
    ],
    audit: [
      { title: "11:30 Completed", description: "P. Ward, tablet" },
      { title: "08:00 Arrived", description: "P. Ward, tablet" },
    ],
  },
];

import type { SorEntry, SorException, SorRateSet } from "@/types/admin";

export const SOR_TOTAL_ENTRIES = 3508;
export const SOR_EXCEPTIONS_COUNT = 17;

export const SOR_RATE_SET_ITEMS = [
  { itemLabel: "LBS 2026 (Leeds Building Services)", itemValue: "lbs-2026" },
  { itemLabel: "Aire 2025", itemValue: "aire-2025" },
];

export const SOR_ENTRIES: SorEntry[] = [
  {
    code: "RF-114",
    description: "Strip and re-slate pitched roof",
    unit: "m²",
    rate: 48,
    section: "Roofing",
  },
  {
    code: "RF-122",
    description: "Replace ridge tiles",
    unit: "m",
    rate: 36,
    section: "Roofing",
  },
  {
    code: "RF-140",
    description: "Lead flashing renewal",
    unit: "m",
    rate: 62,
    section: "Leadwork",
  },
  {
    code: "RF-151",
    description: "Fascia and soffit repair",
    unit: "m",
    rate: 49,
    section: "Carpentry",
  },
  {
    code: "RF-210",
    description: "Renew defective slates",
    unit: "no.",
    rate: 14.5,
    section: "Roofing",
  },
  {
    code: "RF-318",
    description: "Replace lead flashing, chimney",
    unit: "no.",
    rate: 186,
    section: "Roofing",
  },
  {
    code: "RF-322",
    description: "Replace fascia board",
    unit: "m",
    rate: 38,
    section: "Roofing",
  },
  {
    code: "RF-330",
    description: "Refix loose lead flashing",
    unit: "m",
    rate: 54,
    section: "Roofing",
  },
  {
    code: "RF-400",
    description: "Special item (no rate in rate set)",
    unit: "item",
    rate: null,
    section: "Roofing",
  },
];

export const SOR_EXCEPTIONS: SorException[] = [
  {
    row: "212",
    code: "4120",
    problem: "Duplicate code",
    detail: "Also on row 87 with a different rate (68.40 vs 71.00)",
    isDuplicate: true,
  },
  {
    row: "388",
    code: "4310",
    problem: "Duplicate code",
    detail: "Also on row 120 with same description",
    isDuplicate: true,
  },
  {
    row: "402",
    code: "4322",
    problem: "Duplicate code",
    detail: "Also on row 133",
    isDuplicate: true,
  },
  {
    row: "415",
    code: "4510",
    problem: "Duplicate code",
    detail: "Also on row 149 with a different unit",
    isDuplicate: true,
  },
  {
    row: "520",
    code: "",
    problem: "Missing code",
    detail: "Description present, code blank",
    isDuplicate: false,
  },
  {
    row: "603",
    code: "4655",
    problem: "Rate is not a number",
    detail: '"TBC" in rate column',
    isDuplicate: false,
  },
  {
    row: "711",
    code: "4701",
    problem: "Unknown unit",
    detail: 'Unit "sq yd" not recognised',
    isDuplicate: false,
  },
  {
    row: "902",
    code: "4790",
    problem: "Negative rate",
    detail: "-12.50",
    isDuplicate: false,
  },
];

// The exceptions report shows the first rows, the rest are summarised under the table
export const SOR_MORE_EXCEPTIONS = SOR_EXCEPTIONS_COUNT - SOR_EXCEPTIONS.length;

export const SOR_RATE_SETS: SorRateSet[] = [
  {
    name: "LBS 2026",
    contract: "LBS-2026",
    entries: 3508,
    imported: "6 Jan 2026",
    importedBy: "Administrator",
  },
  {
    name: "Aire 2025",
    contract: "AIRE-2025",
    entries: 1120,
    imported: "2 Apr 2025",
    importedBy: "Administrator",
  },
];

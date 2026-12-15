import type { SorCatalogueItem } from "@/types/operative";

export const SOR_TOTAL_CODES = 3508;

export const SOR_CATALOGUE: SorCatalogueItem[] = [
  {
    code: "RF-2104",
    description: "Strip and re-slate, natural slate",
    unit: "m²",
  },
  {
    code: "RF-2105",
    description: "Strip and re-tile, concrete interlocking",
    unit: "m²",
  },
  { code: "RF-2190", description: "Ridge tiles re-bed", unit: "m" },
  { code: "RF-3310", description: "Lead flashing, code 4, renew", unit: "no." },
  { code: "RF-3312", description: "Lead flashing, code 5, renew", unit: "no." },
  {
    code: "RF-3401",
    description: "Valley gutter, lead lined, renew",
    unit: "m",
  },
  {
    code: "RF-4002",
    description: "Flat roof, felt overlay, 3 layer",
    unit: "m²",
  },
  { code: "RF-4110", description: "Flat roof leak repair, patch", unit: "no." },
  { code: "RF-5021", description: "Fascia board replace, uPVC", unit: "m" },
  { code: "RF-5105", description: "Rainwater gutter, replace", unit: "m" },
];

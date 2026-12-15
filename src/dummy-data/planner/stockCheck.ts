import type { StockCheckLine, StockCheckVan } from "@/types/planner";

// Lines counted on van R1, the counted value is what was typed in so far
export const STOCK_CHECK_LINES: StockCheckLine[] = [
  { item: "Breathable membrane, 50 m roll", system: 4, counted: "4" },
  { item: "Roofing battens 50x25, bundle", system: 1, counted: "1" },
  { item: "Clout nails 30mm, box", system: 12, counted: "10" },
  { item: "Roofing sealant, tube", system: 6, counted: "6" },
];

export const STOCK_CHECK_VANS: StockCheckVan[] = [
  { van: "R1", lead: "S. Khan", status: "counting" },
  { van: "R2", lead: "J. Patel", status: "not-started" },
  { van: "R3", lead: "D. Shaw", status: "not-started" },
  { van: "R4", lead: "P. Ward", status: "not-started" },
  { van: "R5", lead: "C. Hall", status: "not-started" },
  { van: "R6", lead: "K. Reid", status: "not-started" },
];

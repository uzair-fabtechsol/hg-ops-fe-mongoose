import type { VanStockLine } from "@/types/operative";

export const VAN_NAME = "Van R2";
export const LAST_CHECKED = "Mon 19 Oct, 16:40";

export const VAN_STOCK_LINES: VanStockLine[] = [
  { item: "Natural slate 500x250", inVan: 40, level: 70, tone: "default" },
  { item: "Clay ridge tile", inVan: 8, level: 30, tone: "warning" },
  { item: "Mortar bag 25kg", inVan: 3, level: 12, tone: "danger" },
  { item: "Clout nails 1kg", inVan: 12, level: 80, tone: "default" },
];

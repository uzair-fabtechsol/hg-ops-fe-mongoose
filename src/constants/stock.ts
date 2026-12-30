// IMPORTS
import { z } from "zod";

import { ALL_FILTER } from "@/constants/user";
import type { StockMovementType } from "@/response-types/stockMovementResponseType";
import type { StockMovementTypeFilter } from "@/types/admin";
import type { AppFilterItem } from "@/types/ui";
import { formatQuantity } from "@/utils/format";

// CONSTANTS
export const VAN_STOCKS_PER_PAGE = 10;
// The cards of one page of the materials of a job
export const JOB_VAN_STOCKS_PER_PAGE = 12;
export const STOCK_MOVEMENTS_PER_PAGE = 10;
// The crates of one page of the operative van view
export const VAN_CRATES_PER_PAGE = 12;
// How long the pointer rests on a crate before its details show
export const VAN_CRATE_HOVER_DELAY_MS = 500;

// The van and material dropdowns list their records page by page
export const STOCK_OPTIONS_PER_PAGE = 10;

export const ALL_VANS_ITEM: AppFilterItem = {
  itemLabel: "All vans",
  itemValue: ALL_FILTER,
};

export const ALL_MATERIALS_ITEM: AppFilterItem = {
  itemLabel: "All materials",
  itemValue: ALL_FILTER,
};

export const STOCK_MOVEMENT_TYPE_LABELS: Record<StockMovementType, string> = {
  restock: "Restock",
  correction: "Correction",
  used: "Used",
};

export const STOCK_MOVEMENT_TYPE_FILTER_ITEMS: AppFilterItem<StockMovementTypeFilter>[] =
  [
    { itemLabel: "All types", itemValue: ALL_FILTER },
    { itemLabel: "Restock", itemValue: "restock" },
    { itemLabel: "Correction", itemValue: "correction" },
    { itemLabel: "Used", itemValue: "used" },
  ];

// Up to 3 decimal places, not below zero
const QUANTITY_SCHEMA = z
  .string()
  .trim()
  .min(1, "Enter the quantity")
  .regex(
    /^(\d+(\.\d{0,3})?|\.\d{1,3})$/,
    "Enter a number, 0 or more, with at most 3 decimal places",
  );

const STOCK_SCHEMA = z.object({
  vanId: z.string().min(1, "Choose the van"),
  materialId: z.string().min(1, "Choose the material"),
});

export const RESTOCK_SCHEMA = STOCK_SCHEMA.extend({
  quantity: QUANTITY_SCHEMA.refine(
    (quantity) => Number(quantity) > 0,
    "The quantity must be above 0",
  ),
  // Optional: left empty, the restock has no note
  note: z.string().trim(),
});

export const CORRECT_STOCK_SCHEMA = STOCK_SCHEMA.extend({
  quantity: QUANTITY_SCHEMA,
  note: z.string().trim().min(1, "Say why the count was wrong"),
});

// The most materials the server records in one request
export const MATERIALS_USED_MAX = 100;

// What a leader types on the material cards. A card left empty was not used.
const MATERIALS_USED_SHAPE = z.object({
  // One amount for each material, by material ID
  used: z.record(
    z.string(),
    z
      .string()
      .trim()
      .regex(
        /^(|\d+(\.\d{0,3})?|\.\d{1,3})$/,
        "Enter a number with at most 3 decimal places",
      )
      .optional(),
  ),
});

// No amount can be above what the van holds plus what the visit already took from it. Both are by material ID.
export const getMaterialsUsedSchema = (
  inVan: Record<string, number>,
  recorded: Record<string, number>,
) =>
  MATERIALS_USED_SHAPE.superRefine(({ used }, context) => {
    Object.entries(used).forEach(([materialId, amount]) => {
      const onVisit = recorded[materialId] ?? 0;

      // NOTE: the count of a material on the visit may not be loaded yet, and the server allows any amount
      if (onVisit > 0 && inVan[materialId] === undefined) return;

      // A count below zero leaves nothing more to use. Rounded, as adding decimals is not exact
      const available =
        Math.round((onVisit + Math.max(inVan[materialId] ?? 0, 0)) * 1000) /
        1000;

      if (Number(amount) > available) {
        context.addIssue({
          code: "custom",
          path: ["used", materialId],
          message:
            available === 0
              ? "There is none left in the van"
              : `Only ${formatQuantity(available)} ${onVisit > 0 ? "available" : "in the van"}`,
        });
      }
    });
  });

import { z } from "zod";

import { ALL_FILTER } from "@/constants/user";
import type {
  MaterialStatus,
  MaterialUnit,
} from "@/response-types/materialResponseType";
import type {
  MaterialStatusFilter,
  MaterialUnitFilter,
  MaterialValues,
} from "@/types/admin";
import type { AppFilterItem } from "@/types/ui";

export const MATERIALS_USED_SCHEMA = z
  .object({
    quantities: z.array(z.number()),
    other: z.string().trim(),
  })
  .refine(
    ({ quantities, other }) =>
      other !== "" || quantities.some((quantity) => quantity > 0),
    { path: ["other"], message: "Choose a quantity first" },
  );

// DIVIDER Material catalogue

export const MATERIALS_PER_PAGE = 10;

export const MATERIAL_UNIT_OPTIONS: { value: MaterialUnit; label: string }[] = [
  { value: "each", label: "Each" },
  { value: "metre", label: "Metre" },
  { value: "kg", label: "Kg" },
  { value: "roll", label: "Roll" },
  { value: "pack", label: "Pack" },
  { value: "box", label: "Box" },
];

export const MATERIAL_STATUS_OPTIONS: {
  value: MaterialStatus;
  label: string;
}[] = [
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
];

export const MATERIAL_UNIT_FILTER_ITEMS: AppFilterItem<MaterialUnitFilter>[] = [
  { itemLabel: "All units", itemValue: ALL_FILTER },
  ...MATERIAL_UNIT_OPTIONS.map(({ value, label }) => ({
    itemLabel: label,
    itemValue: value,
  })),
];

export const MATERIAL_STATUS_FILTER_ITEMS: AppFilterItem<MaterialStatusFilter>[] =
  [
    { itemLabel: "All", itemValue: ALL_FILTER },
    { itemLabel: "Active", itemValue: "active" },
    { itemLabel: "Inactive", itemValue: "inactive" },
  ];

export const MATERIAL_FORM_DEFAULT_VALUES: MaterialValues = {
  categoryId: "",
  title: "",
  unit: "each",
  description: "",
  status: "active",
};

export const MATERIAL_SCHEMA = z.object({
  categoryId: z.string().min(1, "Choose the category"),
  title: z.string().trim().min(1, "Enter the title"),
  unit: z.enum(MATERIAL_UNIT_OPTIONS.map(({ value }) => value)),
  // Optional: left empty, the material has no description
  description: z.string().trim(),
  status: z.enum(["active", "inactive"]),
});

// IMPORTS
import { z } from "zod";

import { ALL_FILTER } from "@/constants/user";
import type { SorLineUnit } from "@/response-types/sorLineResponseType";
import type {
  SorLineStatusFilter,
  SorLineUnitFilter,
  SorLineValues,
} from "@/types/admin";
import type { AppFilterItem } from "@/types/ui";

// CONSTANTS
export const SOR_LINES_PER_PAGE = 10;

// NOTE: the API takes pounds with 2 decimals and stores them as a 32-bit integer of pence
const RATE_MAX = 21_474_836.47;

export const SOR_LINE_UNIT_OPTIONS: { value: SorLineUnit; label: string }[] = [
  { value: "M2", label: "m²" },
  { value: "M", label: "m" },
  { value: "M3", label: "m³" },
  { value: "EACH", label: "Each" },
  { value: "PAIR", label: "Pair" },
  { value: "ITEM", label: "Item" },
  { value: "HOUR", label: "Hour" },
  { value: "WEEK", label: "Week" },
];

export const SOR_LINE_STATUS_OPTIONS: {
  value: SorLineValues["status"];
  label: string;
}[] = [
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
];

export const SOR_LINE_STATUS_FILTER_ITEMS: AppFilterItem<SorLineStatusFilter>[] =
  [
    { itemLabel: "All", itemValue: ALL_FILTER },
    { itemLabel: "Active", itemValue: "active" },
    { itemLabel: "Inactive", itemValue: "inactive" },
  ];

export const SOR_LINE_UNIT_FILTER_ITEMS: AppFilterItem<SorLineUnitFilter>[] = [
  { itemLabel: "All units", itemValue: ALL_FILTER },
  ...SOR_LINE_UNIT_OPTIONS.map(({ value, label }) => ({
    itemLabel: label,
    itemValue: value,
  })),
];

export const SOR_LINE_FORM_DEFAULT_VALUES: SorLineValues = {
  code: "",
  description: "",
  unit: "M2",
  rate: "",
  status: "active",
  companyId: "",
};

// The form turns the typed rate in pounds, for example "5.99", into the number the API needs
export const SOR_LINE_SCHEMA = z.object({
  code: z.string().trim().min(1, "Enter the code"),
  description: z.string().trim().min(1, "Enter the description"),
  unit: z.enum(SOR_LINE_UNIT_OPTIONS.map(({ value }) => value)),
  rate: z
    .string()
    .trim()
    .regex(/^\d+(\.\d{1,2})?$/, "Enter pounds with up to 2 decimals")
    .transform(Number)
    .pipe(
      z
        .number()
        .min(0.01, "Enter a rate above zero")
        .max(RATE_MAX, "The rate is too high"),
    ),
  status: z.enum(["active", "inactive"]),
  companyId: z.string().min(1, "Choose the company"),
});

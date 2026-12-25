// IMPORTS
import { z } from "zod";

import { ALL_FILTER } from "@/constants/user";
import type { MaterialCategoryStatus } from "@/response-types/materialCategoryResponseType";
import type {
  MaterialCategoryStatusFilter,
  MaterialCategoryValues,
} from "@/types/admin";
import type { AppFilterItem } from "@/types/ui";

// CONSTANTS
export const MATERIAL_CATEGORIES_PER_PAGE = 10;

// The category dropdowns of other screens list the categories page by page
export const MATERIAL_CATEGORY_OPTIONS_PER_PAGE = 10;

export const ALL_CATEGORIES_ITEM: AppFilterItem = {
  itemLabel: "All categories",
  itemValue: ALL_FILTER,
};

export const MATERIAL_CATEGORY_STATUS_OPTIONS: {
  value: MaterialCategoryStatus;
  label: string;
}[] = [
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
];

export const MATERIAL_CATEGORY_STATUS_FILTER_ITEMS: AppFilterItem<MaterialCategoryStatusFilter>[] =
  [
    { itemLabel: "All", itemValue: ALL_FILTER },
    { itemLabel: "Active", itemValue: "active" },
    { itemLabel: "Inactive", itemValue: "inactive" },
  ];

export const MATERIAL_CATEGORY_FORM_DEFAULT_VALUES: MaterialCategoryValues = {
  title: "",
  description: "",
  status: "active",
};

export const MATERIAL_CATEGORY_SCHEMA = z.object({
  title: z.string().trim().min(1, "Enter the title"),
  // Optional: left empty, the category has no description
  description: z.string().trim(),
  status: z.enum(["active", "inactive"]),
});

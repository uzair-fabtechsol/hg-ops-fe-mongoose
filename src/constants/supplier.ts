// IMPORTS
import { z } from "zod";

import { ALL_FILTER } from "@/constants/user";
import type { SupplierStatus } from "@/response-types/supplierResponseType";
import type { SupplierStatusFilter, SupplierValues } from "@/types/admin";
import type { AppFilterItem } from "@/types/ui";

// CONSTANTS
export const SUPPLIERS_PER_PAGE = 10;

// The category dropdowns list the material categories page by page
export const SUPPLIER_CATEGORY_OPTIONS_PER_PAGE = 10;

export const ALL_CATEGORIES_ITEM: AppFilterItem = {
  itemLabel: "All categories",
  itemValue: ALL_FILTER,
};

export const SUPPLIER_STATUS_OPTIONS: {
  value: SupplierStatus;
  label: string;
}[] = [
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
];

export const SUPPLIER_STATUS_FILTER_ITEMS: AppFilterItem<SupplierStatusFilter>[] =
  [
    { itemLabel: "All", itemValue: ALL_FILTER },
    { itemLabel: "Active", itemValue: "active" },
    { itemLabel: "Inactive", itemValue: "inactive" },
  ];

export const SUPPLIER_FORM_DEFAULT_VALUES: SupplierValues = {
  name: "",
  categoryIds: [],
  contactName: "",
  phone: "",
  email: "",
  fullAddress: "",
  vatNumber: "",
  paymentTermDays: "",
  description: "",
  status: "active",
};

// Every field but the name and categories is optional, and is left empty when unknown
export const SUPPLIER_SCHEMA = z.object({
  name: z.string().trim().min(1, "Enter the name"),
  categoryIds: z.array(z.string()).min(1, "Choose at least one category"),
  contactName: z.string().trim(),
  phone: z.string().trim(),
  email: z
    .string()
    .trim()
    .refine(
      (value) => value === "" || z.email().safeParse(value).success,
      "Enter a valid email address",
    ),
  fullAddress: z.string().trim(),
  vatNumber: z.string().trim(),
  paymentTermDays: z
    .string()
    .trim()
    .refine(
      (value) => value === "" || (/^\d+$/.test(value) && Number(value) <= 365),
      "Enter whole days from 0 to 365",
    ),
  description: z.string().trim(),
  status: z.enum(["active", "inactive"]),
});

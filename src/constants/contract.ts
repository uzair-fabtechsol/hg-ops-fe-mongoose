// IMPORTS
import { z } from "zod";

import { ALL_FILTER } from "@/constants/user";
import type { ContractStatusFilter, ContractValues } from "@/types/admin";
import type { AppFilterItem } from "@/types/ui";

// CONSTANTS
export const CONTRACTS_PER_PAGE = 10;

export const CONTRACT_STATUS_OPTIONS: {
  value: ContractValues["status"];
  label: string;
}[] = [
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
];

export const CONTRACT_STATUS_FILTER_ITEMS: AppFilterItem<ContractStatusFilter>[] =
  [
    { itemLabel: "All", itemValue: ALL_FILTER },
    { itemLabel: "Active", itemValue: "active" },
    { itemLabel: "Inactive", itemValue: "inactive" },
  ];

export const CONTRACT_FORM_DEFAULT_VALUES: ContractValues = {
  reference: "",
  description: "",
  companyId: "",
  clientId: "",
  startDate: "",
  endDate: "",
  status: "active",
  sorLineIds: [],
};

export const CONTRACT_SCHEMA = z
  .object({
    reference: z.string().trim().min(1, "Enter the contract reference"),
    description: z.string().trim().min(1, "Enter the description"),
    companyId: z.string().min(1, "Choose the company"),
    clientId: z.string().min(1, "Choose the client"),
    startDate: z.string().min(1, "Choose the start date"),
    endDate: z.string().min(1, "Choose the end date"),
    status: z.enum(["active", "inactive"]),
    sorLineIds: z.array(z.string()).min(1, "Choose at least one SOR line"),
  })
  // NOTE: both dates are YYYY-MM-DD, so comparing the strings compares the days
  .refine(
    ({ startDate, endDate }) => !startDate || !endDate || endDate >= startDate,
    {
      path: ["endDate"],
      message: "The end date cannot be before the start date",
    },
  );

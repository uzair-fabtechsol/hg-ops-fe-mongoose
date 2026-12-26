// IMPORTS
import { z } from "zod";

import { ALL_FILTER } from "@/constants/user";
import type { VanStatus } from "@/response-types/vanResponseType";
import type { VanStatusFilter, VanValues } from "@/types/admin";
import type { AppFilterItem, FormSearchSelectOption } from "@/types/ui";

// CONSTANTS
export const VANS_PER_PAGE = 10;

// The gang dropdowns list the roofing gangs page by page
export const VAN_GANG_OPTIONS_PER_PAGE = 10;

export const ALL_GANGS_ITEM: AppFilterItem = {
  itemLabel: "All gangs",
  itemValue: ALL_FILTER,
};

// Picked in the form to leave a van without a gang
export const NO_GANG_OPTION: FormSearchSelectOption = {
  value: "",
  label: "No gang",
};

export const VAN_STATUS_OPTIONS: { value: VanStatus; label: string }[] = [
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
];

export const VAN_STATUS_FILTER_ITEMS: AppFilterItem<VanStatusFilter>[] = [
  { itemLabel: "All", itemValue: ALL_FILTER },
  { itemLabel: "Active", itemValue: "active" },
  { itemLabel: "Inactive", itemValue: "inactive" },
];

export const VAN_FORM_DEFAULT_VALUES: VanValues = {
  registrationNumber: "",
  name: "",
  gangId: "",
  description: "",
  status: "active",
};

export const VAN_SCHEMA = z.object({
  registrationNumber: z.string().trim().min(1, "Enter the registration number"),
  name: z.string().trim().min(1, "Enter the name"),
  // Optional: empty means no gang
  gangId: z.string(),
  // Optional: left empty, the van has no description
  description: z.string().trim(),
  status: z.enum(["active", "inactive"]),
});

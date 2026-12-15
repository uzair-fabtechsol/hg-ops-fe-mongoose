// IMPORTS
import { z } from "zod";

import { ALL_FILTER } from "@/constants/user";
import type { VariationRule } from "@/response-types/variationRuleResponseType";
import type {
  VariationRuleStatusFilter,
  VariationRuleValues,
} from "@/types/admin";
import type { AppFilterItem } from "@/types/ui";

// CONSTANTS
export const VARIATION_RULES_PER_PAGE = 9;

export const VARIATION_RULE_STATUS_OPTIONS: {
  value: VariationRule["status"];
  label: string;
}[] = [
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
];

export const VARIATION_RULE_STATUS_FILTER_ITEMS: AppFilterItem<VariationRuleStatusFilter>[] =
  [
    { itemLabel: "All", itemValue: ALL_FILTER },
    { itemLabel: "Active", itemValue: "active" },
    { itemLabel: "Inactive", itemValue: "inactive" },
  ];

export const VARIATION_RULE_FORM_DEFAULT_VALUES: VariationRuleValues = {
  title: "",
  description: "",
  status: "active",
};

export const VARIATION_RULE_SCHEMA = z.object({
  title: z.string().trim().min(1, "Enter the title"),
  description: z.string().trim().min(1, "Enter the description"),
  status: z.enum(["active", "inactive"]),
});

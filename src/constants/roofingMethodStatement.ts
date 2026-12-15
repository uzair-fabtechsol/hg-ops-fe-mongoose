// IMPORTS
import { z } from "zod";

import { ALL_FILTER } from "@/constants/user";
import type { RoofingMethodStatement } from "@/response-types/roofingMethodStatementResponseType";
import type {
  RoofingMethodStatementStatusFilter,
  RoofingMethodStatementValues,
} from "@/types/admin";
import type { AppFilterItem } from "@/types/ui";

// CONSTANTS
export const ROOFING_METHOD_STATEMENTS_PER_PAGE = 9;

// The API accepts a step order from 1 to 1000
const STEP_ORDER_MAX = 1000;

export const ROOFING_METHOD_STATEMENT_STATUS_OPTIONS: {
  value: RoofingMethodStatement["status"];
  label: string;
}[] = [
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
];

export const ROOFING_METHOD_STATEMENT_STATUS_FILTER_ITEMS: AppFilterItem<RoofingMethodStatementStatusFilter>[] =
  [
    { itemLabel: "All", itemValue: ALL_FILTER },
    { itemLabel: "Active", itemValue: "active" },
    { itemLabel: "Inactive", itemValue: "inactive" },
  ];

export const ROOFING_METHOD_STATEMENT_FORM_DEFAULT_VALUES: RoofingMethodStatementValues =
  {
    stepOrder: "",
    title: "",
    description: "",
    status: "active",
  };

// The form turns the typed step order, for example "2", into the number the API needs
export const ROOFING_METHOD_STATEMENT_SCHEMA = z.object({
  stepOrder: z
    .string()
    .trim()
    .regex(/^\d+$/, "Enter a whole number")
    .transform(Number)
    .pipe(
      z
        .number()
        .min(1, "Enter at least 1")
        .max(STEP_ORDER_MAX, `Enter ${STEP_ORDER_MAX} or less`),
    ),
  title: z.string().trim().min(1, "Enter the title"),
  description: z.string().trim(),
  status: z.enum(["active", "inactive"]),
});

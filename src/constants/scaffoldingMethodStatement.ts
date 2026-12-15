// IMPORTS
import { z } from "zod";

import { ALL_FILTER } from "@/constants/user";
import type {
  ScaffoldingMethodStatement,
  ScaffoldingActivityType as ScaffoldingMethodStatementActivityType,
} from "@/response-types/scaffoldingMethodStatementResponseType";
import type {
  ScaffoldingMethodStatementActivityFilter,
  ScaffoldingMethodStatementStatusFilter,
  ScaffoldingMethodStatementValues,
} from "@/types/admin";
import type { AppFilterItem } from "@/types/ui";

// CONSTANTS
export const SCAFFOLDING_METHOD_STATEMENTS_PER_PAGE = 9;

// The API accepts a step order from 1 to 1000
const STEP_ORDER_MAX = 1000;

export const SCAFFOLDING_METHOD_STATEMENT_STATUS_OPTIONS: {
  value: ScaffoldingMethodStatement["status"];
  label: string;
}[] = [
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
];

export const SCAFFOLDING_METHOD_STATEMENT_STATUS_FILTER_ITEMS: AppFilterItem<ScaffoldingMethodStatementStatusFilter>[] =
  [
    { itemLabel: "All", itemValue: ALL_FILTER },
    { itemLabel: "Active", itemValue: "active" },
    { itemLabel: "Inactive", itemValue: "inactive" },
  ];

export const SCAFFOLDING_METHOD_STATEMENT_ACTIVITY_OPTIONS: {
  value: ScaffoldingMethodStatementActivityType;
  label: string;
}[] = [
  { value: "erection", label: "Erection" },
  { value: "alteration", label: "Alteration" },
  { value: "dismantling", label: "Dismantling" },
];

export const SCAFFOLDING_METHOD_STATEMENT_ACTIVITY_FILTER_ITEMS: AppFilterItem<ScaffoldingMethodStatementActivityFilter>[] =
  [
    { itemLabel: "All", itemValue: ALL_FILTER },
    ...SCAFFOLDING_METHOD_STATEMENT_ACTIVITY_OPTIONS.map(
      ({ value, label }) => ({
        itemLabel: label,
        itemValue: value,
      }),
    ),
  ];

export const SCAFFOLDING_METHOD_STATEMENT_FORM_DEFAULT_VALUES: ScaffoldingMethodStatementValues =
  {
    activityType: "erection",
    stepOrder: "",
    title: "",
    description: "",
    status: "active",
  };

// The form turns the typed step order, for example "2", into the number the API needs
export const SCAFFOLDING_METHOD_STATEMENT_SCHEMA = z.object({
  activityType: z.enum(["erection", "alteration", "dismantling"]),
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

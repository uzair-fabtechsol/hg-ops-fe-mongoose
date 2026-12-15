// IMPORTS
import { z } from "zod";

import type { PriorityRuleValues } from "@/types/admin";

// CONSTANTS
export const PRIORITY_RULES_PER_PAGE = 9;

// NOTE: the API takes a whole number of days and stores it as a 32-bit integer
const TARGET_DAYS_MAX = 2_147_483_647;

export const PRIORITY_RULE_FORM_DEFAULT_VALUES: PriorityRuleValues = {
  title: "",
  description: "",
  targetDays: "",
};

// The form turns the typed target days, for example "7", into the number the API needs
export const PRIORITY_RULE_SCHEMA = z.object({
  title: z.string().trim().min(1, "Enter the title"),
  description: z.string().trim().min(1, "Enter the description"),
  targetDays: z
    .string()
    .trim()
    .regex(/^\d+$/, "Enter a whole number")
    .transform(Number)
    .pipe(
      z
        .number()
        .min(1, "Enter at least 1")
        .max(TARGET_DAYS_MAX, "The number is too high"),
    ),
});

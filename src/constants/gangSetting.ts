// IMPORTS
import { z } from "zod";

import type { GangSettingValues } from "@/types/admin";

// CONSTANTS
// The API rejects a larger number
const MEMBERS_LIMIT = 2_147_483_647;

// A number of gang members, typed as text, for example "5"
const MEMBERS_SCHEMA = z
  .string()
  .trim()
  .regex(/^\d+$/, "Enter a whole number")
  .transform(Number)
  .pipe(
    z
      .number()
      .min(1, "Enter at least 1")
      .max(MEMBERS_LIMIT, "The number is too high"),
  );

// The form that saves a gang setting. It turns the typed text into the request body of POST and PATCH on /roofing-gang-settings and /scaffolding-gang-settings.
export const GANG_SETTING_SCHEMA = z
  .object({
    maxMembersPerGang: MEMBERS_SCHEMA,
    understaffedThreshold: MEMBERS_SCHEMA,
  })
  // NOTE: the API rejects a threshold above the maximum
  .refine(
    ({ understaffedThreshold, maxMembersPerGang }) =>
      understaffedThreshold <= maxMembersPerGang,
    {
      message:
        "The understaffed threshold cannot be more than the most members",
      path: ["understaffedThreshold"],
    },
  );

export const GANG_SETTING_DEFAULT_VALUES: GangSettingValues = {
  maxMembersPerGang: "",
  understaffedThreshold: "",
};

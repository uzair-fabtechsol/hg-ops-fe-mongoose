import { z } from "zod";

import { parseMoney } from "@/utils/format";

export const BILLING_VALUE_SCHEMA = z.object({
  value: z
    .string()
    .refine((value) => parseMoney(value) > 0, "Enter a value above zero"),
});

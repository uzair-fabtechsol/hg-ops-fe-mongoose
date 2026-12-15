import { z } from "zod";

import { formatExactMoney, parseMoney } from "@/utils/format";

// Two amounts are the same when they differ by less than half a penny
export const PENNY_TOLERANCE = 0.005;

export const CREDIT_NOTE_SCHEMA = z
  .object({
    bill: z.string().min(1, "Choose the original supplier bill"),
    creditNumber: z.string().trim().min(1, "Enter the credit note number"),
    creditDate: z.string().min(1, "Choose the credit date"),
    amount: z
      .string()
      .refine((value) => parseMoney(value) > 0, "Enter an amount above zero"),
    reason: z.string(),
    splits: z.array(z.string()),
  })
  .superRefine(({ amount, splits }, context) => {
    const credit = parseMoney(amount);
    const split = splits.reduce((sum, value) => sum + parseMoney(value), 0);

    if (Math.abs(split - credit) >= PENNY_TOLERANCE) {
      context.addIssue({
        code: "custom",
        path: ["splits"],
        message: `The split must equal the credit amount (${formatExactMoney(credit)}).`,
      });
    }
  });

export const REFUND_SCHEMA = z.object({ reference: z.string() });

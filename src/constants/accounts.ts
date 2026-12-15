import { z } from "zod";

export const MARK_PAID_SCHEMA = z.object({ reference: z.string() });

export const RAISE_WITH_CONTROLLER_SCHEMA = z.object({
  problem: z.string().trim().min(1, "Describe which figure looks wrong"),
});

export const RAISE_WITH_PLANNER_SCHEMA = z.object({
  problem: z.string().trim().min(1, "Describe what looks wrong"),
});

export const RETURN_REASONS = [
  "Quantity differs from the SOR",
  "Hours differ from the timesheet",
  "Client or contract reference unclear",
  "Variation not approved by the client",
  "Other",
].map((reason) => ({ value: reason, label: reason }));

export const RETURN_SCHEMA = z.object({
  reason: z.string().min(1, "Choose what needs clarifying"),
  note: z.string(),
});

// The invoice can only be marked raised once the required check is ticked
export const getQuickBooksSchema = (requiredCheck: {
  id: string;
  title: string;
}) =>
  z.object({
    vatTreatment: z.enum(["20", "reverse-charge", "0"]),
    checks: z
      .array(z.string())
      .refine(
        (checks) => checks.includes(requiredCheck.id),
        `Tick "${requiredCheck.title}" first`,
      ),
  });

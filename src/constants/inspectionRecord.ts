import { z } from "zod";

export const INSPECTION_RECORD_SCHEMA = z
  .object({
    inspector: z.string(),
    dateTime: z.string(),
    reason: z.string(),
    result: z.enum(["pass", "fail"]),
    findings: z.string(),
    remedialAction: z.string(),
    remedialOwner: z.string(),
    remedialDue: z.string(),
    isTagUpdated: z.boolean(),
  })
  .superRefine(({ result, findings, isTagUpdated }, context) => {
    const addError = (path: string, message: string) =>
      context.addIssue({ code: "custom", path: [path], message });

    if (!isTagUpdated) {
      addError(
        "isTagUpdated",
        "Confirm the physical tag has been updated before saving.",
      );
    }

    if (result === "fail" && !findings.trim()) {
      addError("findings", "Add the findings for a failed inspection.");
    }
  });

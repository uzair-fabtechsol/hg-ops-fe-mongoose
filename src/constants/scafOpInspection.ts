import { z } from "zod";

import type { ScafOpInspectionAnswer } from "@/types/scafOp";

export const INSPECTION_CHECKS = [
  "Base plates and sole boards sound",
  "Standards plumb and braced",
  "Ledgers and transoms secure",
  "Boards complete and fixed",
  "Guard rails and toe boards in place",
  "Ties secure and tested",
  "Ladder access safe and tied",
  "Scaffold tag fitted and dated",
];

export const INSPECTION_ANSWER_OPTIONS: {
  value: ScafOpInspectionAnswer;
  label: string;
}[] = [
  { value: "yes", label: "Yes" },
  { value: "no", label: "No" },
];

const PHOTO_SCHEMA = z.object({ id: z.string(), url: z.string() });

export const INSPECTION_SCHEMA = z
  .object({
    answers: z.array(z.enum(["yes", "no"])),
    findings: z.string().trim(),
    inspector: z.string().min(1, "Choose the inspector who signs"),
    tagPhotos: z.array(PHOTO_SCHEMA),
    otherPhotos: z.array(PHOTO_SCHEMA),
  })
  .superRefine(({ answers, findings, tagPhotos }, context) => {
    const addError = (path: string, message: string) =>
      context.addIssue({ code: "custom", path: [path], message });

    if (tagPhotos.length === 0) {
      addError("tagPhotos", "A photo of the dated inspection tag is required.");
    }

    if (answers.includes("no") && !findings) {
      addError("findings", "Describe what failed and what needs fixing.");
    }
  });

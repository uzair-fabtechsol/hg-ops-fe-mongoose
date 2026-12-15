import { z } from "zod";

import type { ScafOpJobKind } from "@/types/scafOp";

export const PAUSE_REASONS = [
  "Waiting for materials",
  "Weather",
  "Access blocked",
  "Client or tenant",
  "Break",
];

// Things the gang can record as used or ask the Controller for
export const MATERIAL_ITEMS = [
  "Standard tubes",
  "Ledger tubes",
  "Boards",
  "Putlogs",
  "Couplers",
  "Base plates and sole boards",
  "Ties and anchors",
  "Toe boards",
  "Ladders",
  "Netting or sheeting",
];

export const URGENCY_OPTIONS = ["Today", "Tomorrow", "This week"];

// The checks to tick before the client signs, for each kind of job
export const SIGN_OFF_CHECKS: Record<ScafOpJobKind, string[]> = {
  erect: [
    "Scaffold complete to the design and tied in",
    "Guard rails, toe boards and ladder access fitted",
    "Base plates and sole boards checked",
    "Scaffold tag fitted and filled in",
    "Handover inspection passed",
    "Client or site representative shown the scaffold and its limits",
  ],
  dismantle: [
    "All scaffold components removed",
    "Materials loaded and secure on the van",
    "Site left clean and safe",
    "Ground, pavement and property checked for damage",
    "Client or site representative has seen the site",
  ],
};

// The steps of a job, from the first look at it to the client's signature
export const RUN_STEPS = ["Job", "Safety check", "Work", "Finish", "Handover"];

export const getSignOffSchema = (kind: ScafOpJobKind, checkCount: number) =>
  z
    .object({
      ticked: z.array(z.string()),
      note: z.string().trim(),
      by: z.string().trim(),
      client: z.string().trim(),
      isSigned: z.boolean(),
      tagPhoto: z.array(z.string()),
    })
    .superRefine(({ ticked, client, isSigned, tagPhoto }, context) => {
      const addError = (path: string, message: string) =>
        context.addIssue({ code: "custom", path: [path], message });

      if (kind === "erect" && tagPhoto.length === 0) {
        addError("tagPhoto", "Add a photo of the dated inspection tag.");
      }
      if (ticked.length < checkCount) {
        addError("ticked", "Tick every check first.");
      }
      if (!client) {
        addError(
          "client",
          `Enter who accepted the ${kind === "erect" ? "handover" : "site"}.`,
        );
      }
      if (!isSigned) {
        addError("isSigned", "The client or site representative must sign.");
      }
    });

export const JOB_MATERIALS_SCHEMA = z.object({
  mode: z.enum(["used", "request"]),
  item: z.string(),
  quantity: z.string().refine((value) => Number(value) > 0, "Enter a quantity"),
  urgency: z.string(),
  note: z.string(),
});

export const JOB_SAFETY_SCHEMA = z.object({
  answers: z.array(
    z.enum(["yes", "no", ""]).refine((answer) => answer !== "", "Answer this"),
  ),
});

export const WORK_QUANTITY_SCHEMA = z.object({
  quantity: z
    .string()
    .refine((value) => Number(value) > 0, "Enter a quantity first"),
});

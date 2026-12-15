import { z } from "zod";

export const INSPECTION_REVIEW_SCHEMA = z.object({
  tagConfirmed: z.boolean(),
  note: z.string(),
});

export const TAG_NOT_CONFIRMED_MESSAGE =
  "Confirm the tag photo shows a readable date before marking Pass.";

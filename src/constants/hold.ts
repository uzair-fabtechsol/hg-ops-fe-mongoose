import { z } from "zod";

export const HOLD_SCHEMA = z.object({
  scaffold: z.string().min(1, "Choose a scaffold"),
  type: z.string().min(1, "Choose a type"),
  reason: z.string().trim().min(1, "Enter why it must stay up"),
  until: z.string().min(1, "Choose a hold until / review date"),
});

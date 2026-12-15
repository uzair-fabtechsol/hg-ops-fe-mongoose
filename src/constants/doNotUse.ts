import { z } from "zod";

export const DO_NOT_USE_SCHEMA = z.object({
  scaffold: z.string().min(1, "Choose a scaffold"),
  reason: z.string().trim().min(1, "Enter a reason"),
});

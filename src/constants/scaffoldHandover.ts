import { z } from "zod";

export const SCAFFOLD_HANDOVER_SCHEMA = z.object({
  loading: z.string(),
  notes: z.string(),
  nascFile: z.string().min(1, "Attach the NASC sheet to enable."),
});

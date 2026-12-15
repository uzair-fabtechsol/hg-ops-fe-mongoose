import { z } from "zod";

export const MATERIALS_USED_SCHEMA = z
  .object({
    quantities: z.array(z.number()),
    other: z.string().trim(),
  })
  .refine(
    ({ quantities, other }) =>
      other !== "" || quantities.some((quantity) => quantity > 0),
    { path: ["other"], message: "Choose a quantity first" },
  );

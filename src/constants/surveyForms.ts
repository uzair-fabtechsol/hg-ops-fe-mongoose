import { z } from "zod";

const isPositive = (value: string) => Number(value) > 0;

export const SURVEY_INSTRUCTIONS_TEXT =
  "Attend the address, survey the roof and surroundings, and report what is needed so the planner can price, allocate and plan the work. Record access, hazards and any scaffold requirement.";

export const SURVEY_STEPS = [
  "Check in with the occupier or site contact before you start",
  "Take wide, close-up and access photographs",
  "Note hazards, access and anything that affects the work",
  "List the recommended works and draft SOR codes with quantities",
  "Raise a scaffold request if the roof needs access equipment",
  "Record any proposed variation, then submit to the planners",
];

export const SCAFFOLD_REQUIREMENTS = [
  "Full roof access",
  "Loading bay",
  "Chimney work",
  "Pavement or road closure",
  "Hoist",
];

export const NOTE_SCHEMA = z.object({
  text: z.string().trim().min(1, "Write a note first."),
});

export const WORK_SCHEMA = z.object({
  text: z.string().trim().min(1, "Describe the recommended work."),
});

export const SOR_LINE_SCHEMA = z.object({
  code: z.string().min(1, "Choose a SOR code."),
  quantity: z.string().refine(isPositive, "Enter a quantity above zero."),
});

export const VARIATION_SCHEMA = z.object({
  text: z.string().trim().min(1, "Describe the proposed variation."),
  estimate: z
    .string()
    .refine(
      (value) => value === "" || Number(value) >= 0,
      "Enter an amount of zero or more.",
    ),
});

export const SCAFFOLD_SCHEMA = z.object({
  location: z.string().trim().min(1, "Enter where on the building."),
  height: z.string().refine(isPositive, "Enter the rough height."),
  width: z.string().refine(isPositive, "Enter the rough width or length."),
  neededBy: z.string(),
  details: z.string(),
  requirements: z.array(z.string()),
});

export const PHOTO_CAPTION_SCHEMA = z.object({
  caption: z.string().trim(),
});

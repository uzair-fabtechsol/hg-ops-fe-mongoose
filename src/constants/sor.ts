import { z } from "zod";

export const SOR_SECTION_OPTIONS = [
  { value: "Roofing", label: "Roofing" },
  { value: "Leadwork", label: "Leadwork" },
  { value: "Carpentry", label: "Carpentry" },
  { value: "Scaffolding", label: "Scaffolding" },
];

export const SOR_IMPORT_RATE_SET_OPTIONS = [
  { value: "lbs-2026", label: "LBS-2026 (replace LBS 2026)" },
  { value: "aire-2025", label: "AIRE-2025" },
  { value: "new", label: "New rate set" },
];

export const SOR_DUPLICATE_OPTIONS = [
  { value: "report", label: "Report as exception (do not overwrite)" },
  { value: "keep", label: "Keep existing" },
  { value: "replace", label: "Replace with new rate" },
];

// The code and description are only asked when a new entry is added
export const getSorEntrySchema = (isNewEntry: boolean) =>
  z
    .object({
      code: z.string().trim(),
      description: z.string().trim(),
      unit: z.string().trim().min(1, "Enter the unit, for example m2"),
      rate: z
        .string()
        .trim()
        .refine((value) => Number(value) > 0, "Enter a rate above zero"),
      section: z.string().min(1, "Choose the section"),
      effectiveFrom: z.string(),
    })
    .superRefine(({ code, description }, ctx) => {
      if (!isNewEntry) return;
      if (!code) {
        ctx.addIssue({ code: "custom", path: ["code"], message: "Enter the code" });
      }
      if (!description) {
        ctx.addIssue({
          code: "custom",
          path: ["description"],
          message: "Enter the description",
        });
      }
    });

export const SOR_IMPORT_SCHEMA = z.object({
  rateSet: z.string().min(1, "Choose the rate set"),
  file: z.custom<FileList>(
    (value) => value instanceof FileList && value.length > 0,
    "Choose a CSV or Excel file",
  ),
  duplicates: z.string().min(1, "Choose what to do with duplicate codes"),
});

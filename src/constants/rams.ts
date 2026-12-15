import { z } from "zod";

import type { RamsTemplateView } from "@/types/admin";

export const RAMS_TEMPLATE_VIEW_OPTIONS: {
  value: RamsTemplateView;
  label: string;
}[] = [
  { value: "roofing-risk-assessments", label: "Roofing Risk Assessments" },
  { value: "roofing-method-statements", label: "Roofing Method Statements" },
  {
    value: "scaffolding-risk-assessments",
    label: "Scaffolding Risk Assessments",
  },
  {
    value: "scaffolding-method-statements",
    label: "Scaffolding Method Statements",
  },
];

export const NO_PHOTO = "none";

export const RAMS_SEVERITY_OPTIONS = [
  {
    value: "critical",
    label: "Critical failure: stop the job and alert planners",
  },
  { value: "standard", label: "Continue (standard question)" },
];

export const RAMS_PHOTO_OPTIONS = [
  { value: NO_PHOTO, label: "No photo" },
  { value: "scaffold-tag", label: "Photo of the scaffold tag" },
  { value: "doc-register", label: "Photo of a document" },
];

export const RAMS_QUESTION_SCHEMA = z.object({
  text: z.string().trim().min(1, "Enter the question text"),
  helpText: z.string().trim(),
  severity: z.string().min(1, "Choose what happens on No"),
  photo: z.string().min(1, "Choose the photo"),
});

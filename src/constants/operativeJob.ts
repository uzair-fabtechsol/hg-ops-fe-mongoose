import { z } from "zod";

import type { NoteScope } from "@/types/operative";

export const NOTE_SCOPE_OPTIONS: { value: NoteScope; label: string }[] = [
  { value: "visit", label: "This visit" },
  { value: "job", label: "Whole job" },
];

export const URGENCY_OPTIONS = [
  { value: "Today", label: "Today" },
  { value: "Tomorrow", label: "Tomorrow" },
  { value: "This week", label: "This week" },
];

export const DELIVER_OPTIONS = [
  { value: "the site", label: "The site" },
  { value: "the van", label: "The van" },
  { value: "HQ for collection", label: "Collect from HQ" },
];

export const MATERIAL_SUGGESTIONS = [
  "Natural slate 500x250",
  "Roofing batten 38x25 (3.6 m)",
  "Lead code 4 (m)",
  "Slate nails 40 mm (kg)",
  "Ridge tiles",
  "Breathable felt (roll)",
];

export const JOB_NOTE_SCHEMA = z.object({
  scope: z.enum(["visit", "job"]),
  text: z.string().trim().min(1, "Type a note first"),
});

export const MATERIAL_REQUEST_SCHEMA = z.object({
  item: z.string().trim().min(1, "Say what you need"),
  quantity: z.string().refine((value) => Number(value) > 0, "Say how many"),
  urgency: z.string(),
  deliverTo: z.string(),
  note: z.string(),
});

export const QUANTITY_SCHEMA = z.object({
  quantity: z
    .string()
    .refine((value) => value !== "" && Number(value) >= 0, "Enter a quantity"),
});

// The tabs of the job workspace
export const JOB_WORKSPACE_TABS = [
  { value: "summary", label: "Summary" },
  { value: "photos", label: "Photos" },
  { value: "notes", label: "Notes" },
  { value: "materials", label: "Materials" },
  { value: "sor", label: "SOR" },
  { value: "rams", label: "RAMS" },
  { value: "visits", label: "Visits" },
];

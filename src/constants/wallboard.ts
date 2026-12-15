import { z } from "zod";

export const REFRESH_OPTIONS = [
  { value: "30 seconds", label: "30 seconds" },
  { value: "1 minute", label: "1 minute" },
  { value: "5 minutes", label: "5 minutes" },
];

export const COMPANY_OPTIONS = [
  { value: "Houston Group Roofing", label: "Houston Group Roofing" },
  { value: "HG Scaffolding Ltd", label: "HG Scaffolding Ltd" },
  { value: "Both, alternating", label: "Both, alternating" },
];

export const THEME_OPTIONS = [
  { value: "Dark", label: "Dark (recommended for TV)" },
  { value: "Light", label: "Light" },
];

export const ROTATE_OPTIONS = [
  { value: "Off", label: "Off" },
  { value: "20 seconds", label: "20 seconds" },
];

export const WALLBOARD_SCHEMA = z.object({
  refresh: z.string().min(1, "Choose how often the wallboard refreshes"),
  company: z.string().min(1, "Choose the company shown"),
  theme: z.string().min(1, "Choose the theme"),
  rotate: z.string().min(1, "Choose how often panels rotate"),
});

// How often the wallboard asks for new data, and how many missed refreshes make the data stale
export const WALLBOARD_REFRESH_SECONDS = 30;
export const WALLBOARD_STALE_AFTER_REFRESHES = 3;

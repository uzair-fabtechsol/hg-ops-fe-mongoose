import { z } from "zod";

const toOptions = (values: string[]) =>
  values.map((value) => ({ value, label: value }));

export const JOB_RECORD_OPTIONS = toOptions(["7 years", "6 years", "10 years"]);
export const INSPECTION_OPTIONS = toOptions(["7 years", "10 years"]);
export const PHOTO_OPTIONS = toOptions(["7 years", "3 years"]);
export const AUDIT_LOG_OPTIONS = toOptions(["7 years", "10 years"]);
export const DISABLED_USER_OPTIONS = toOptions([
  "Keep 2 years then anonymise",
  "Anonymise immediately",
]);
export const GPS_OPTIONS = toOptions(["1 year", "2 years"]);

export const EXPORT_COMPANY_OPTIONS = toOptions([
  "Both companies",
  "Houston Group Roofing",
  "HG Scaffolding Ltd",
]);
export const EXPORT_FORMAT_OPTIONS = toOptions([
  "CSV + files (zip)",
  "JSON + files (zip)",
]);

export const RETENTION_SCHEMA = z.object({
  jobRecords: z.string().min(1, "Choose a retention period"),
  inspections: z.string().min(1, "Choose a retention period"),
  photos: z.string().min(1, "Choose a retention period"),
  auditLog: z.string().min(1, "Choose a retention period"),
  disabledUsers: z.string().min(1, "Choose what happens to disabled accounts"),
  gpsData: z.string().min(1, "Choose a retention period"),
});

export const EXPORT_SCHEMA = z.object({
  company: z.string().min(1, "Choose the company"),
  format: z.string().min(1, "Choose the format"),
});

import type {
  DeletionRequest,
  ExportValues,
  RetentionValues,
} from "@/types/admin";
import type { ItemsListItem } from "@/types/ui";

export const RETENTION_DEFAULTS: RetentionValues = {
  jobRecords: "7 years",
  inspections: "7 years",
  photos: "7 years",
  auditLog: "7 years",
  disabledUsers: "Keep 2 years then anonymise",
  gpsData: "1 year",
};

export const EXPORT_DEFAULTS: ExportValues = {
  company: "Both companies",
  format: "CSV + files (zip)",
};

export const PREVIOUS_EXPORT: Pick<ItemsListItem, "title" | "description"> = {
  title: "Full export, 1 Oct 2026",
  description: "Administrator · 412 MB · expires 31 Oct",
};

export const DELETION_REQUESTS: DeletionRequest[] = [
  {
    id: "DR-004",
    subject: "D. Marsh (former operative)",
    type: "Erase personal data",
    received: "12 Oct",
    due: "11 Nov",
    status: "Pending",
  },
  {
    id: "DR-003",
    subject: "Private customer PRV-0088",
    type: "Erase personal data",
    received: "2 Sep",
    due: "2 Oct",
    status: "Completed",
    completedOn: "20 Sep",
  },
];

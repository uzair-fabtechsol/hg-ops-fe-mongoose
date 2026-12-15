import type { AuditEntry } from "@/types/admin";

export const AUDIT_ENTRIES: AuditEntry[] = [
  {
    date: "2026-10-20",
    time: "08:14",
    actor: "Administrator",
    area: "Users",
    action: "Disabled user",
    record: "D. Marsh",
    change: "Status Active to Disabled; sessions ended",
  },
  {
    date: "2026-10-20",
    time: "08:02",
    actor: "System",
    area: "Settings",
    action: "Notification sent",
    record: "Monday supplier invoice task",
    change: "Sent to Roofing Planner",
  },
  {
    date: "2026-10-19",
    time: "16:30",
    actor: "Administrator",
    area: "Rates",
    action: "Scheduled hourly rate",
    record: "J. Patel",
    change: "£22.00 to £23.00 effective 2 Nov 2026",
  },
  {
    date: "2026-10-19",
    time: "11:05",
    actor: "Administrator",
    area: "SOR",
    action: "Imported price list",
    record: "LBS 2026",
    change: "3,491 added, 17 exceptions",
  },
  {
    date: "2026-10-16",
    time: "15:20",
    actor: "Administrator",
    area: "Users",
    action: "Added user",
    record: "R. Holt",
    change: "Role Scaffolding Operative, HG Scaffolding Ltd",
  },
  {
    date: "2026-10-15",
    time: "09:45",
    actor: "Administrator",
    area: "Gangs",
    action: "Changed pairing",
    record: "R5",
    change: "B. Young replaced by C. Hall as leader",
  },
  {
    date: "2026-10-12",
    time: "14:10",
    actor: "Administrator",
    area: "Data",
    action: "Deletion request received",
    record: "DR-004",
    change: "Personal data erasure for D. Marsh",
  },
  {
    date: "2026-10-09",
    time: "10:00",
    actor: "System",
    area: "Data",
    action: "Full export generated",
    record: "Both companies",
    change: "412 MB zip, 1 Oct",
  },
  {
    date: "2026-10-02",
    time: "13:35",
    actor: "Administrator",
    area: "Settings",
    action: "Edited RAMS template",
    record: "Roofing RAMS check",
    change: "Version 6 to 7, 1 question added",
  },
];

// Date range shown when the tab opens
export const DEFAULT_FROM = new Date(2026, 9, 1);
export const DEFAULT_TO = new Date(2026, 9, 20);

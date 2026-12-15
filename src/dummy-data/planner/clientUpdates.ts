import { Link, Rows3 } from "lucide-react";

import type { ItemsListItem } from "@/types/ui";

// NOTE: the Connect checklist is part of the job, so these open the jobs list for now
const JOBS_PAGE = "/planner/jobs";
const SCAFFOLD_REQUESTS_PAGE = "/planner/scaffold-requests";

export const CLIENT_UPDATES: ItemsListItem[] = [
  {
    title: "Update Connect: LBS-48170",
    description: "12 Beck Rd · tell the client the work is complete",
    icon: Link,
    tone: "info",
    action: { label: "Update", to: JOBS_PAGE },
  },
  {
    title: "Update Connect: LBS-48175",
    description: "4 Dene St · tell the client the work is complete",
    icon: Link,
    tone: "info",
    action: { label: "Update", to: JOBS_PAGE },
  },
  {
    title: "Update Connect: LBS-48166",
    description: "9 Ash Grove · tell the client the work is complete",
    icon: Link,
    tone: "info",
    action: { label: "Update", to: JOBS_PAGE },
  },
  {
    title: "Scaffold SCR-296 awaiting the client",
    description: "LBS-48140 · record their answer from Connect or email",
    icon: Rows3,
    tone: "warning",
    action: { label: "Open", to: SCAFFOLD_REQUESTS_PAGE },
  },
  {
    title: "Scaffold SCR-297 awaiting the client",
    description: "LBS-48230 · record their answer from Connect or email",
    icon: Rows3,
    tone: "warning",
    action: { label: "Open", to: SCAFFOLD_REQUESTS_PAGE },
  },
];

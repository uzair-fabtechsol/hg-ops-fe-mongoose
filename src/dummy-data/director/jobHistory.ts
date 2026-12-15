import type { JobHistoryData } from "@/types/shared";

export const JOB_HISTORY: JobHistoryData = {
  id: "LBS-48213",
  address: "22 Park Lane, Leeds",
  client: "Leeds Building Services",
  gang: "R2",
  status: { label: "Verified", tone: "success" },
  timeline: [
    {
      title: "Job verified, ready to export",
      description: "20 Oct, 12:30 · Planner (audited)",
    },
    {
      title: "End Job: Completed. 12 photos added",
      description: "20 Oct, 11:58 · R2 tablet · recorded 11:41 offline",
    },
    {
      title: "RAMS completed, no critical failures",
      description: "20 Oct, 09:14 · R2 tablet",
      tone: "danger",
    },
    {
      title: "Start Job",
      description:
        "20 Oct, 09:12 · Operative Leader J. Patel · visit clock started for both",
    },
    {
      title: "Allocated to gang R2",
      description:
        "19 Oct, 16:40 · Planner · board warned: full day (not blocked)",
      tone: "warning",
    },
    {
      title: "Job created with Connect reference",
      description: "19 Oct, 15:02 · Planner · duplicate check passed",
    },
  ],
  record: [
    { label: "Connect ref", value: "LBS-48213" },
    { label: "Priority", value: "7-day" },
    { label: "Connect status", value: "Acknowledged" },
    { label: "HG-Ops status", value: "Completed" },
    { label: "Visits", value: 1 },
    { label: "Exported", value: "Not yet" },
  ],
};

import type { JobHistoryData } from "@/types/shared";

export const JOB_HISTORY: JobHistoryData = {
  id: "LBS-48195",
  address: "31 Oak St, Leeds LS9",
  client: "Aire Housing",
  gang: "R1",
  status: { label: "Verified", tone: "success" },
  timeline: [
    {
      title: "Job verified, ready to invoice",
      description: "20 Oct, 12:30 · Planner (audited)",
    },
    {
      title: "End Job: Completed. 9 photos added",
      description: "20 Oct, 11:58 · R1 tablet · recorded 11:41 offline",
    },
    {
      title: "RAMS completed, no critical failures",
      description: "20 Oct, 09:14 · R1 tablet",
    },
    {
      title: "Start Job",
      description: "20 Oct, 09:12 · Team Leader · visit clock started for both",
    },
    {
      title: "Allocated to gang R1",
      description: "19 Oct, 16:40 · Planner",
      tone: "warning",
    },
    {
      title: "Job created with Connect reference",
      description: "19 Oct, 15:02 · Planner · duplicate check passed",
    },
  ],
  record: [
    { label: "Reference", value: "LBS-48195" },
    { label: "Client", value: "Aire Housing" },
    { label: "Priority", value: "7-day" },
    { label: "HG-Ops status", value: "Completed" },
    { label: "Invoiced", value: "Not yet" },
  ],
};

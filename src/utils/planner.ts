import { PRIORITY_ORDER } from "@/constants/planner";
import type { UnallocatedJob } from "@/types/planner";

// Overdue jobs first, then by priority, then by the nearest deadline
export const sortUnallocatedJobs = (jobs: UnallocatedJob[]) =>
  [...jobs].sort(
    (a, b) =>
      Number(a.deadlineDays >= 0) - Number(b.deadlineDays >= 0) ||
      PRIORITY_ORDER.indexOf(a.priority) - PRIORITY_ORDER.indexOf(b.priority) ||
      a.deadlineDays - b.deadlineDays,
  );

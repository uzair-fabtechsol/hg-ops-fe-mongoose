// IMPORTS
import { Clock } from "lucide-react";

import SectionCard from "@/components/common/SectionCard";
import Timeline from "@/components/common/Timeline";
import type { JobDetailData } from "@/types/planner";

// TYPES
type JobDetailHistoryTabProps = {
  job: JobDetailData;
};

// CMP CMP CMP
const JobDetailHistoryTab = ({ job }: JobDetailHistoryTabProps) => {
  // VARS

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <SectionCard
      title="Job history"
      icon={Clock}
      action={
        <span className="text-muted-foreground">
          newest first · append-only
        </span>
      }
    >
      <Timeline items={job.history} />
    </SectionCard>
  );
};

export default JobDetailHistoryTab;

// IMPORTS
import { Clock } from "lucide-react";

import SectionCard from "@/components/common/SectionCard";
import Timeline from "@/components/common/Timeline";
import type { TimelineItem } from "@/types/ui";

// TYPES
type JobHistoryTimelineProps = {
  items: TimelineItem[];
};

// CMP CMP CMP
const JobHistoryTimeline = ({ items }: JobHistoryTimelineProps) => {
  // VARS

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <SectionCard
      title="Timeline"
      icon={Clock}
      action={<span className="text-muted-foreground">append-only</span>}
    >
      <Timeline items={items} />
    </SectionCard>
  );
};

export default JobHistoryTimeline;

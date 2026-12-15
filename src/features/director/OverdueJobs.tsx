// IMPORTS
import { Clock } from "lucide-react";

import ItemsList from "@/components/common/ItemsList";
import SectionCard from "@/components/common/SectionCard";
import { OVERDUE_JOBS } from "@/dummy-data/director/alertsAndActions";

// CMP CMP CMP
const OverdueJobs = () => {
  // VARS

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <SectionCard title="Overdue jobs" icon={Clock}>
      <ItemsList items={OVERDUE_JOBS} />
    </SectionCard>
  );
};

export default OverdueJobs;

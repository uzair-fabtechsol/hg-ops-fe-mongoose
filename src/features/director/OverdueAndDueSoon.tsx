// IMPORTS
import { Clock } from "lucide-react";

import ItemsListSections from "@/components/common/ItemsListSections";
import SectionCard from "@/components/common/SectionCard";
import { OVERDUE_AND_DUE_SOON } from "@/dummy-data/director/needsAttention";

// CMP CMP CMP
const OverdueAndDueSoon = () => {
  // VARS

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <SectionCard title="Overdue & due soon" icon={Clock}>
      <ItemsListSections sections={OVERDUE_AND_DUE_SOON} />
    </SectionCard>
  );
};

export default OverdueAndDueSoon;

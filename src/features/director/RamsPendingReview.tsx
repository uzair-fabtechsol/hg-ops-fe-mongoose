// IMPORTS
import { Shield } from "lucide-react";

import ItemsList from "@/components/common/ItemsList";
import SectionCard from "@/components/common/SectionCard";
import { RAMS_PENDING_REVIEW } from "@/dummy-data/director/alertsAndActions";

// CMP CMP CMP
const RamsPendingReview = () => {
  // VARS

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <SectionCard title="RAMS pending review" icon={Shield}>
      <ItemsList items={RAMS_PENDING_REVIEW} />
    </SectionCard>
  );
};

export default RamsPendingReview;

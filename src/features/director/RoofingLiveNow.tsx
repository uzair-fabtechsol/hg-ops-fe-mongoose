// IMPORTS
import { House } from "lucide-react";

import ItemsList from "@/components/common/ItemsList";
import SectionCard from "@/components/common/SectionCard";
import { ROOFING_LIVE_NOW } from "@/dummy-data/director/operationsToday";

// CMP CMP CMP
const RoofingLiveNow = () => {
  // VARS

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <SectionCard
      title="Roofing live now"
      icon={House}
      action={<span className="text-primary-light">5 live · 1 blocked</span>}
    >
      <ItemsList items={ROOFING_LIVE_NOW} />
    </SectionCard>
  );
};

export default RoofingLiveNow;

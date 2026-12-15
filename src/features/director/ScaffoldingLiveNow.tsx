// IMPORTS
import { Rows3 } from "lucide-react";

import ItemsList from "@/components/common/ItemsList";
import SectionCard from "@/components/common/SectionCard";
import { SCAFFOLDING_LIVE_NOW } from "@/dummy-data/director/operationsToday";

// CMP CMP CMP
const ScaffoldingLiveNow = () => {
  // VARS

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <SectionCard
      title="Scaffolding live now"
      icon={Rows3}
      action={<span className="text-primary-light">3 live · 1 blocked</span>}
    >
      <ItemsList items={SCAFFOLDING_LIVE_NOW} />
    </SectionCard>
  );
};

export default ScaffoldingLiveNow;

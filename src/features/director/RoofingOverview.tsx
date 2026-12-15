// IMPORTS
import { House } from "lucide-react";

import MetricGrid from "@/components/common/MetricGrid";
import SectionCard from "@/components/common/SectionCard";
import { Button } from "@/components/ui/button";
import { ROOFING_OVERVIEW } from "@/dummy-data/director/companyOverview";

// CMP CMP CMP
const RoofingOverview = () => {
  // VARS

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <SectionCard
      title="Roofing overview"
      icon={House}
      action={
        <Button to="/director/financial" variant="link" size="xs">
          Group view
        </Button>
      }
    >
      <MetricGrid items={ROOFING_OVERVIEW} />
    </SectionCard>
  );
};

export default RoofingOverview;

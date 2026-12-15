// IMPORTS
import { Rows3 } from "lucide-react";

import MetricGrid from "@/components/common/MetricGrid";
import SectionCard from "@/components/common/SectionCard";
import { Button } from "@/components/ui/button";
import { SCAFFOLDING_OVERVIEW } from "@/dummy-data/director/companyOverview";

// CMP CMP CMP
const ScaffoldingOverview = () => {
  // VARS

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <SectionCard
      title="Scaffolding overview"
      icon={Rows3}
      action={
        <Button to="/director/financial" variant="link" size="xs">
          Group view
        </Button>
      }
    >
      <MetricGrid items={SCAFFOLDING_OVERVIEW} />
    </SectionCard>
  );
};

export default ScaffoldingOverview;

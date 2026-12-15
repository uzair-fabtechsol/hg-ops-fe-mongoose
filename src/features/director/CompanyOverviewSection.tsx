// IMPORTS
import CardGrid from "@/components/common/CardGrid";
import PageSection from "@/components/common/PageSection";

import RoofingOverview from "./RoofingOverview";
import ScaffoldingOverview from "./ScaffoldingOverview";

// CMP CMP CMP
const CompanyOverviewSection = () => {
  // VARS

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <PageSection
      title="Company overview"
      description="roofing and scaffolding side by side, live from the tablets"
    >
      <CardGrid columns={2}>
        <RoofingOverview />
        <ScaffoldingOverview />
      </CardGrid>
    </PageSection>
  );
};

export default CompanyOverviewSection;

// IMPORTS
import CardGrid from "@/components/common/CardGrid";
import PageSection from "@/components/common/PageSection";

import OverdueAndDueSoon from "./OverdueAndDueSoon";
import RoofingByContractPriority from "./RoofingByContractPriority";
import ScaffoldingInspections from "./ScaffoldingInspections";
import WeeklyScaffoldBilling from "./WeeklyScaffoldBilling";

// CMP CMP CMP
const NeedsAttentionSection = () => {
  // VARS

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <PageSection
      id="needs-attention"
      title="Needs attention"
      description="deadlines and work waiting for a gang"
    >
      <CardGrid columns={2}>
        <OverdueAndDueSoon />

        <div className="flex flex-col gap-4">
          <RoofingByContractPriority />
          <WeeklyScaffoldBilling />
        </div>
      </CardGrid>

      <ScaffoldingInspections />
    </PageSection>
  );
};

export default NeedsAttentionSection;

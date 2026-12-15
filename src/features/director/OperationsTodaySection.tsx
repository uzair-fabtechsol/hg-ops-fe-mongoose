// IMPORTS
import CardGrid from "@/components/common/CardGrid";
import PageSection from "@/components/common/PageSection";

import JobHealthToday from "./JobHealthToday";
import JobPipelineToday from "./JobPipelineToday";
import RoofingLiveNow from "./RoofingLiveNow";
import ScaffoldingLiveNow from "./ScaffoldingLiveNow";

// CMP CMP CMP
const OperationsTodaySection = () => {
  // VARS

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <PageSection
      title="Operations today"
      description="where the work stands across both companies"
    >
      <CardGrid columns={2}>
        <JobPipelineToday />
        <JobHealthToday />
      </CardGrid>

      <CardGrid columns={2}>
        <RoofingLiveNow />
        <ScaffoldingLiveNow />
      </CardGrid>
    </PageSection>
  );
};

export default OperationsTodaySection;

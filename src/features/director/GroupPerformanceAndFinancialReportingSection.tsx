// IMPORTS
import CardGrid from "@/components/common/CardGrid";
import PageSection from "@/components/common/PageSection";

import FinancialReporting from "./FinancialReporting";
import OverallGroupPerformance from "./OverallGroupPerformance";

// CMP CMP CMP
const GroupPerformanceAndFinancialReportingSection = () => {
  // VARS

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <PageSection
      title="Group performance & financial reporting"
      description="how the group is doing, and where the money reports live"
    >
      <CardGrid columns={2}>
        <OverallGroupPerformance />
        <FinancialReporting />
      </CardGrid>
    </PageSection>
  );
};

export default GroupPerformanceAndFinancialReportingSection;

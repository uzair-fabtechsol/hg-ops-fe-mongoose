// IMPORTS
import { Receipt } from "lucide-react";

import PageFlexCol from "@/components/common/PageFlexCol";
import PageHeader from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";

import CompletionReportSection from "./CompletionReportSection";
import CompanyOverviewSection from "./CompanyOverviewSection";
import GroupPerformanceAndFinancialReportingSection from "./GroupPerformanceAndFinancialReportingSection";
import NeedsAttentionSection from "./NeedsAttentionSection";
import OperationsTodaySection from "./OperationsTodaySection";
import PriorityAlertsAndLiveActivitySection from "./PriorityAlertsAndLiveActivitySection";
import TeamsSection from "./TeamsSection";
import TodayAtAGlanceSection from "./TodayAtAGlanceSection";

// CMP CMP CMP
const LiveOperationsDashboardTab = () => {
  // VARS

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <PageFlexCol>
      <PageHeader
        pageHeading="Good morning, Director"
        pageDescription="Both companies at a glance"
        pageHeaderRightSection={
          <Button to="/director/scaffold-billing">
            <Receipt /> Review billing batch
          </Button>
        }
      />
      <TodayAtAGlanceSection />
      <CompanyOverviewSection />
      <PriorityAlertsAndLiveActivitySection />
      <NeedsAttentionSection />
      <OperationsTodaySection />
      <TeamsSection />
      <GroupPerformanceAndFinancialReportingSection />
      <CompletionReportSection />
    </PageFlexCol>
  );
};

export default LiveOperationsDashboardTab;

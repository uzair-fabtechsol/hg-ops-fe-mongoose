// IMPORTS
import { Plus, Receipt } from "lucide-react";

import PageFlexCol from "@/components/common/PageFlexCol";
import PageHeader from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";

import DashboardStatCardsSection from "./DashboardStatCardsSection";
import JobRecordsAndDocumentsSection from "./JobRecordsAndDocumentsSection";
import LiveScaffoldsSection from "./LiveScaffoldsSection";
import ReadyForStrikingSection from "./ReadyForStrikingSection";
import ScaffoldsToAllocateSection from "./ScaffoldsToAllocateSection";
import SevenDayInspectionsSection from "./SevenDayInspectionsSection";
import WeeklyBillingOverviewSection from "./WeeklyBillingOverviewSection";

// CMP CMP CMP
const Dashboard = () => {
  // VARS

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <PageFlexCol>
      <PageHeader
        pageHeading="Scaffolding dashboard"
        pageDescription="Tuesday, 20 Oct 2026 · what to allocate, what is live, what to strike and what to inspect."
        pageHeaderRightSection={
          <div className="flex gap-2">
            {/* NOTE There is no standalone job route yet, so this opens the erections page */}
            <Button to="/controller/erections" variant="outline">
              <Plus /> New standalone job
            </Button>
            <Button to="/controller/weekly-billing">
              <Receipt /> Weekly billing
            </Button>
          </div>
        }
      />
      <DashboardStatCardsSection />
      <ScaffoldsToAllocateSection />
      <LiveScaffoldsSection />
      <ReadyForStrikingSection />
      <SevenDayInspectionsSection />
      <WeeklyBillingOverviewSection />
      <JobRecordsAndDocumentsSection />
    </PageFlexCol>
  );
};

export default Dashboard;

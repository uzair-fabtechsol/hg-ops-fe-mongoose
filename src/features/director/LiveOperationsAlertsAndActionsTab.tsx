// IMPORTS
import { Receipt } from "lucide-react";

import CardGrid from "@/components/common/CardGrid";
import PageFlexCol from "@/components/common/PageFlexCol";
import PageHeader from "@/components/common/PageHeader";
import StatCard from "@/components/common/StatCard";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { ALERTS_SUMMARY } from "@/dummy-data/director/alertsAndActions";

import InspectionsDue from "./InspectionsDue";
import OverdueJobs from "./OverdueJobs";
import RamsPendingReview from "./RamsPendingReview";
import TimesheetsToApprove from "./TimesheetsToApprove";

// CMP CMP CMP
const LiveOperationsAlertsAndActionsTab = () => {
  // VARS

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <PageFlexCol>
      <PageHeader
        pageHeading="Alerts & actions"
        pageDescription="Directors only receive the billing email. Everything else lives here."
      />

      <CardGrid columns={4}>
        {ALERTS_SUMMARY.map((item) => (
          <StatCard key={item.label} {...item} />
        ))}
      </CardGrid>

      <CardGrid columns={2}>
        <div className="flex flex-col gap-4">
          <RamsPendingReview />
          <OverdueJobs />
        </div>
        <div className="flex flex-col gap-4">
          <InspectionsDue />
          <TimesheetsToApprove />
        </div>
      </CardGrid>

      <Alert>
        <Receipt />
        <AlertDescription>
          <span>
            Weekly scaffold billing batch is waiting for approval.{" "}
            <Button
              to="/director/scaffold-billing"
              variant="link"
              size="xs"
              className="h-auto px-0 text-sm"
            >
              Open batch
            </Button>
          </span>
        </AlertDescription>
      </Alert>
    </PageFlexCol>
  );
};

export default LiveOperationsAlertsAndActionsTab;

// IMPORTS
import { Receipt } from "lucide-react";

import PageSection from "@/components/common/PageSection";
import SectionCard from "@/components/common/SectionCard";
import StatusBadge from "@/components/common/StatusBadge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { WEEKLY_BILLING_OVERVIEW } from "@/dummy-data/controller/weeklyBillingOverview";
import { formatMoney } from "@/utils/format";

// CMP CMP CMP
const WeeklyBillingOverviewSection = () => {
  // VARS
  const {
    batchName,
    total,
    scaffoldCount,
    externalTotal,
    status,
    lastInvoiced,
    query,
  } = WEEKLY_BILLING_OVERVIEW;

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <PageSection
      id="weekly-billing-overview"
      title="Weekly billing overview"
      description="built from handed-over scaffolds"
    >
      <SectionCard
        title="Weekly batch"
        icon={Receipt}
        action={
          <Button to="/controller/weekly-billing" variant="link">
            Open the weekly batch →
          </Button>
        }
      >
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center gap-6">
            <div className="flex min-w-56 flex-1 flex-col gap-1">
              <span className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                Batch {batchName}
              </span>
              <span className="text-4xl font-bold">{formatMoney(total)}</span>
              <span className="text-muted-foreground">
                {scaffoldCount} handed-over scaffolds ·{" "}
                {formatMoney(externalTotal)} external
              </span>
            </div>

            <StatusBadge {...status} />

            {lastInvoiced && (
              <span className="text-muted-foreground">
                Last invoiced: {lastInvoiced.batchName} ·{" "}
                {formatMoney(lastInvoiced.total)}
              </span>
            )}

            <Button>Prepare and send</Button>
          </div>

          {query && (
            <Alert variant="warning">
              <AlertTitle>Query from {query.role}</AlertTitle>
              <AlertDescription>{query.text}</AlertDescription>
            </Alert>
          )}
        </div>
      </SectionCard>
    </PageSection>
  );
};

export default WeeklyBillingOverviewSection;

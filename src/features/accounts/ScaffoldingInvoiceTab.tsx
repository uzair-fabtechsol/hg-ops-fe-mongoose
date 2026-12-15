// IMPORTS
import {
  ArrowRight,
  Flag,
  Layers,
  Lock,
  PoundSterling,
  Receipt,
  TriangleAlert,
  Users,
} from "lucide-react";
import { useState } from "react";

import AppTable from "@/components/common/AppTable";
import CardGrid from "@/components/common/CardGrid";
import EmptyState from "@/components/common/EmptyState";
import PageFlexCol from "@/components/common/PageFlexCol";
import PageHeader from "@/components/common/PageHeader";
import SectionCard from "@/components/common/SectionCard";
import StatCard from "@/components/common/StatCard";
import StatusBadge from "@/components/common/StatusBadge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { SCAFFOLD_BATCH_STATUS } from "@/dummy-data/accounts/scaffoldingInvoice";
import {
  BILLING_BATCH_NAME,
  BILLING_LINES,
} from "@/dummy-data/controller/weeklyBilling";
import type { ScaffoldBatchStatus } from "@/types/accounts";
import type { BillingLine } from "@/types/controller";
import type { AppTableColumn, StatusBadgeItem } from "@/types/ui";
import { formatMoney } from "@/utils/format";

import RaiseWithControllerDialog from "./RaiseWithControllerDialog";

// CONSTANTS
const STATUS_BADGES: Record<ScaffoldBatchStatus, StatusBadgeItem> = {
  draft: { label: "Being prepared", tone: "neutral" },
  sent: { label: "Awaiting approval", tone: "warning" },
  reapproval: { label: "Needs reapproval", tone: "danger" },
  approved: { label: "Director approved", tone: "success" },
};

const LOCKED_MESSAGES: Record<
  Exclude<ScaffoldBatchStatus, "approved">,
  string
> = {
  draft: "The Controller is still preparing this week's batch.",
  sent: "The Controller sent this batch and it is waiting for a director to approve it. You will be notified.",
  reapproval:
    "The batch was changed after it was sent and needs approving again.",
};

const COLUMNS: AppTableColumn<BillingLine>[] = [
  {
    key: "scaffold",
    label: "Scaffold",
    render: ({ scaffold, source }) => (
      <div className="flex flex-col">
        <span className="font-semibold">{scaffold}</span>
        <span className="text-muted-foreground">{source}</span>
      </div>
    ),
  },
  { key: "site", label: "Site" },
  { key: "handover", label: "Handover" },
  {
    key: "value",
    label: "Approved value",
    align: "right",
    render: ({ value }) => formatMoney(value),
  },
];

// CMP CMP CMP
const ScaffoldingInvoiceTab = () => {
  // VARS
  const [isRaiseOpen, setIsRaiseOpen] = useState(false);

  const status = SCAFFOLD_BATCH_STATUS;
  const total = BILLING_LINES.reduce((sum, { value }) => sum + value, 0);
  const externalTotal = BILLING_LINES.filter(
    ({ isExternal }) => isExternal,
  ).reduce((sum, { value }) => sum + value, 0);
  const internalCount = BILLING_LINES.filter(
    ({ isExternal }) => !isExternal,
  ).length;

  // FUNCTIONS
  // TODO: send the question to the Controller through the API
  const handleRaise = () =>
    toast.add({ type: "success", title: "Raised with the Controller" });

  // JSX JSX JSX
  return (
    <PageFlexCol>
      <PageHeader
        pageHeading={`Batch ${BILLING_BATCH_NAME}`}
        pageDescription="Weekly scaffold batch. Visible to Accounts only after a director approves. Read only."
        pageHeaderRightSection={<StatusBadge {...STATUS_BADGES[status]} />}
      />

      <div className="flex flex-col gap-4">
        {status === "reapproval" && (
          <Alert variant="destructive">
            <TriangleAlert />
            <AlertDescription>
              <b>Changed, needs reapproval.</b> Do not raise an invoice from the
              earlier version.
            </AlertDescription>
          </Alert>
        )}

        {status !== "approved" ? (
          <EmptyState
            icon={Lock}
            title="Not available yet"
            description={LOCKED_MESSAGES[status]}
          />
        ) : (
          <>
            <CardGrid columns={4}>
              <StatCard
                label="Batch total"
                value={formatMoney(total)}
                icon={PoundSterling}
                description="excl. VAT · billed at 100%"
              />
              <StatCard
                label="Scaffolds"
                value={BILLING_LINES.length}
                icon={Layers}
                description="handed over, not yet billed"
              />
              <StatCard
                label="Intercompany"
                value={formatMoney(total - externalTotal)}
                icon={Receipt}
                description={`${internalCount} scaffolds`}
              />
              <StatCard
                label="External (standalone)"
                value={formatMoney(externalTotal)}
                icon={Users}
                description="reported apart"
              />
            </CardGrid>

            <SectionCard
              title="Scaffolds in this batch"
              icon={Layers}
              action={<span className="text-muted-foreground">Read only</span>}
            >
              <div className="flex flex-col gap-3">
                <AppTable columns={COLUMNS} data={BILLING_LINES} />

                <div className="flex items-center justify-end gap-6 border-t pt-3">
                  <span className="font-bold">Total</span>
                  <span className="text-lg font-bold">
                    {formatMoney(total)}
                  </span>
                </div>
              </div>
            </SectionCard>

            <SectionCard title="Next step" icon={Flag}>
              <div className="flex flex-wrap items-center gap-4">
                <p className="min-w-64 flex-1 text-muted-foreground">
                  Open the hand-off pack and raise the QuickBooks sales invoice
                  manually. Wrong figure? Raise it with the Controller. Accounts
                  cannot edit values.
                </p>
                <Button
                  variant="destructive"
                  onClick={() => setIsRaiseOpen(true)}
                >
                  Raise with Controller
                </Button>
                <Button to="?tab=quickbooks-pack" rightIcon={<ArrowRight />}>
                  Open the hand-off pack
                </Button>
              </div>
            </SectionCard>
          </>
        )}
      </div>

      <RaiseWithControllerDialog
        isOpen={isRaiseOpen}
        onClose={() => setIsRaiseOpen(false)}
        onSubmit={handleRaise}
      />
    </PageFlexCol>
  );
};

export default ScaffoldingInvoiceTab;

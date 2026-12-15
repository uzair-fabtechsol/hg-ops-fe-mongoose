// IMPORTS
import { Check, Clock, Layers, Receipt, Rows3, Store } from "lucide-react";
import { useState } from "react";

import AppTable from "@/components/common/AppTable";
import CardGrid from "@/components/common/CardGrid";
import PageFlexCol from "@/components/common/PageFlexCol";
import PageHeader from "@/components/common/PageHeader";
import SectionCard from "@/components/common/SectionCard";
import StatCard from "@/components/common/StatCard";
import StatusBadge from "@/components/common/StatusBadge";
import Timeline from "@/components/common/Timeline";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { BILLING_BATCH } from "@/dummy-data/director/scaffoldBilling";
import type { BillingBatchLine } from "@/types/director";
import type { AppTableColumn, StatCardItem, TimelineItem } from "@/types/ui";
import { formatMoney } from "@/utils/format";

// HELPER FUNCTIONS
const sumValues = (lines: BillingBatchLine[]) =>
  lines.reduce((total, { value }) => total + value, 0);

// CONSTANTS
const COLUMNS: AppTableColumn<BillingBatchLine>[] = [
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

const APPROVAL_ENTRY: TimelineItem = {
  title: "Just now · Director",
  description: "Approved. Released to Accounts",
};

// CMP CMP CMP
const ScaffoldBilling = () => {
  // VARS
  const { reference, lines, activity } = BILLING_BATCH;
  const [isApproved, setIsApproved] = useState(false);

  const externalLines = lines.filter(({ isExternal }) => isExternal);
  const intercompanyLines = lines.filter(({ isExternal }) => !isExternal);
  const total = sumValues(lines);

  const summary: StatCardItem[] = [
    {
      label: "Batch total",
      value: formatMoney(total),
      icon: Receipt,
      description: "excl. VAT · billed at 100%",
    },
    {
      label: "Scaffolds",
      value: lines.length,
      icon: Rows3,
      description: "handed over, not yet billed",
    },
    {
      label: "Intercompany",
      value: formatMoney(sumValues(intercompanyLines)),
      icon: Layers,
      description: `${intercompanyLines.length} scaffolds`,
    },
    {
      label: "External (standalone)",
      value: formatMoney(sumValues(externalLines)),
      icon: Store,
      description: "reported apart",
    },
  ];

  const activityItems = isApproved ? [APPROVAL_ENTRY, ...activity] : activity;

  // FUNCTIONS
  // TODO: send the approval to the API. For now it only lasts until a reload.
  const handleApprove = () => {
    setIsApproved(true);
  };

  // JSX JSX JSX
  return (
    <PageFlexCol>
      <PageHeader
        pageHeading={`Batch ${reference}`}
        pageDescription="Prepared by the Scaff-Ops Controller. Either director can approve alone."
        pageHeaderRightSection={
          isApproved ? (
            <StatusBadge label="Approved" tone="success" />
          ) : (
            <StatusBadge label="Awaiting approval" tone="warning" />
          )
        }
      />

      {isApproved && (
        <Alert>
          <Check />
          <AlertDescription>
            Approved by Director. Accounts can now raise the QuickBooks invoice.
          </AlertDescription>
        </Alert>
      )}

      <CardGrid columns={4}>
        {summary.map((item) => (
          <StatCard key={item.label} {...item} />
        ))}
      </CardGrid>

      <SectionCard title="Scaffolds in this batch" icon={Rows3}>
        <div className="flex flex-col gap-3">
          <AppTable columns={COLUMNS} data={lines} />
          <p className="px-3 text-right font-bold">
            Total {formatMoney(total)}
          </p>
        </div>
      </SectionCard>

      <Card className="rounded-lg">
        <CardContent className="flex flex-wrap items-center gap-4">
          <div className="min-w-64 flex-1">
            <p className="font-semibold">Everything correct?</p>
            <p className="text-muted-foreground">
              Approving releases the batch to Accounts for the QuickBooks
              invoice. Any later change by the Controller sends it back to you.
            </p>
          </div>

          {/* TODO: collect the question and send it to the Controller */}
          <Button variant="destructive">Raise with Controller</Button>
          <Button
            leftIcon={<Check />}
            disabled={isApproved}
            onClick={handleApprove}
          >
            Approve batch
          </Button>
        </CardContent>
      </Card>

      <SectionCard title="Activity" icon={Clock}>
        <Timeline items={activityItems} />
      </SectionCard>
    </PageFlexCol>
  );
};

export default ScaffoldBilling;

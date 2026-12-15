// IMPORTS
import {
  Clock,
  Flag,
  Layers,
  Mail,
  Pencil,
  PoundSterling,
  Receipt,
  Users,
} from "lucide-react";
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
import { toast } from "@/components/ui/toast";
import {
  BILLING_BATCH_NAME,
  BILLING_LINES,
} from "@/dummy-data/controller/weeklyBilling";
import type { BillingLine, BillingStatus } from "@/types/controller";
import type { AppTableColumn, StatusBadgeItem, TimelineItem } from "@/types/ui";
import { formatExactMoney, formatMoney } from "@/utils/format";

import BillingValueField from "./BillingValueField";

// CONSTANTS
const STATUS_BADGES: Record<BillingStatus, StatusBadgeItem> = {
  draft: { label: "Draft", tone: "neutral" },
  sent: { label: "Awaiting approval", tone: "warning" },
  reapproval: { label: "Needs reapproval", tone: "danger" },
};

const READY_TITLES: Record<BillingStatus, string> = {
  draft: "Ready to send?",
  sent: "Waiting for a director",
  reapproval: "Ready to send again?",
};

// CMP CMP CMP
const WeeklyBilling = () => {
  // VARS
  const [lines, setLines] = useState(BILLING_LINES);
  const [status, setStatus] = useState<BillingStatus>("draft");
  const [isEditing, setIsEditing] = useState(false);
  const [activity, setActivity] = useState<TimelineItem[]>([]);

  const total = lines.reduce((sum, { value }) => sum + value, 0);
  const externalTotal = lines
    .filter(({ isExternal }) => isExternal)
    .reduce((sum, { value }) => sum + value, 0);
  const internalCount = lines.filter(({ isExternal }) => !isExternal).length;

  const canSend =
    (status === "draft" || status === "reapproval") && lines.length > 0;

  // FUNCTIONS
  const addActivity = (title: string) =>
    setActivity((current) => [
      { title, description: "Just now · Controller" },
      ...current,
    ]);

  // TODO: email both directors and save the batch through the API
  const handleSend = () => {
    addActivity(
      status === "reapproval"
        ? "Batch emailed to both directors again"
        : "Batch emailed to both directors",
    );
    setStatus("sent");
    toast.add({ type: "success", title: "Batch emailed to both directors" });
  };

  const handleEditValue = (scaffold: string, value: number) => {
    const line = lines.find((entry) => entry.scaffold === scaffold);

    if (!line || line.value === value) return;

    setLines((current) =>
      current.map((entry) =>
        entry.scaffold === scaffold ? { ...entry, value } : entry,
      ),
    );
    addActivity(`${scaffold} value changed to ${formatExactMoney(value)}`);

    // Changing a value after the batch was sent sends it back for approval
    if (status === "sent") {
      setStatus("reapproval");
      toast.add({
        type: "warning",
        title: "Value changed after sending: reapproval required",
      });
    } else {
      toast.add({ type: "success", title: "Value updated" });
    }
  };

  const columns: AppTableColumn<BillingLine>[] = [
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
      render: ({ scaffold, value }) =>
        isEditing ? (
          <BillingValueField
            // A new key shows the saved value again after it was changed
            key={`${scaffold}-${value}`}
            scaffold={scaffold}
            value={value}
            onSave={(next) => handleEditValue(scaffold, next)}
          />
        ) : (
          formatMoney(value)
        ),
    },
  ];

  // JSX JSX JSX
  return (
    <PageFlexCol>
      <PageHeader
        pageHeading={`Batch ${BILLING_BATCH_NAME}`}
        pageDescription="Built from handed-over scaffolds, billed at 100% of client-approved value. Sending emails both directors; either can approve alone. Accounts see it only after approval."
        pageHeaderRightSection={<StatusBadge {...STATUS_BADGES[status]} />}
      />

      <div className="flex flex-col gap-4">
        {status === "sent" && (
          <Alert variant="warning">
            <Mail />
            <AlertDescription>
              <b>Sent to both directors.</b> Awaiting approval from either.
              Editing a value now sends it back for reapproval.
            </AlertDescription>
          </Alert>
        )}

        {status === "reapproval" && (
          <Alert variant="destructive">
            <Flag />
            <AlertDescription>
              <b>Edited after sending.</b> Send it to both directors again for
              approval.
            </AlertDescription>
          </Alert>
        )}

        <CardGrid columns={4}>
          <StatCard
            label="Batch total"
            value={formatMoney(total)}
            icon={PoundSterling}
            description="excl. VAT · billed at 100%"
          />
          <StatCard
            label="Scaffolds"
            value={lines.length}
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
          action={
            isEditing && (
              <span className="text-muted-foreground">
                Change a value, then press Done
              </span>
            )
          }
        >
          <div className="flex flex-col gap-3">
            <AppTable columns={columns} data={lines} />

            <div className="flex items-center justify-end gap-6 border-t pt-3">
              <span className="font-bold">Total</span>
              <span className="text-lg font-bold">{formatMoney(total)}</span>
            </div>
          </div>
        </SectionCard>

        <SectionCard title={READY_TITLES[status]} icon={Mail}>
          <div className="flex flex-wrap items-center gap-4">
            <p className="min-w-64 flex-1 text-muted-foreground">
              {canSend
                ? "Sending emails both directors. Either can approve alone. Accounts see it only after approval."
                : "Nothing more to do here until a director approves."}
            </p>
            <Button
              variant="outline"
              leftIcon={<Pencil />}
              onClick={() => setIsEditing((current) => !current)}
            >
              {isEditing ? "Done" : "Edit values"}
            </Button>
            <Button
              leftIcon={<Mail />}
              disabled={!canSend}
              onClick={handleSend}
            >
              {status === "reapproval"
                ? "Resend to directors"
                : "Send to directors"}
            </Button>
          </div>
        </SectionCard>

        <CardGrid columns={2}>
          <SectionCard title="Activity" icon={Clock}>
            {activity.length === 0 ? (
              <p className="text-muted-foreground">Nothing yet.</p>
            ) : (
              <Timeline items={activity} />
            )}
          </SectionCard>

          <SectionCard title="Queries raised" icon={Flag}>
            <p className="text-muted-foreground">No queries.</p>
          </SectionCard>
        </CardGrid>
      </div>
    </PageFlexCol>
  );
};

export default WeeklyBilling;

// IMPORTS
import { Check, Shield, TriangleAlert } from "lucide-react";
import { useState } from "react";

import ItemsList from "@/components/common/ItemsList";
import PageFlexCol from "@/components/common/PageFlexCol";
import PageHeader from "@/components/common/PageHeader";
import SectionCard from "@/components/common/SectionCard";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { DO_NOT_USE_ITEMS } from "@/dummy-data/controller/doNotUse";
import { INSPECTION_REGISTER } from "@/dummy-data/controller/inspectionRegister";
import type { DoNotUseItem, DoNotUseValues } from "@/types/controller";
import type { ItemsListItem } from "@/types/ui";

import SetDoNotUseDialog from "./SetDoNotUseDialog";

// CONSTANTS
const GANG_LEADS: Record<string, string> = { S1: "A. Walker", S2: "R. Marsh" };

// Sample "today" used for a newly flagged scaffold
const TODAY = "20 Oct";

// HELPER FUNCTIONS
const getClearingSteps = ({
  remedial,
  owner,
  pendingReportId,
}: DoNotUseItem): ItemsListItem[] => {
  const isRemedialDone = remedial !== "open";

  const remedialDescription = {
    open: `Still open for ${owner}.`,
    fixed: "Marked fixed",
    none: "None recorded",
  }[remedial];

  return [
    {
      icon: isRemedialDone ? Check : TriangleAlert,
      tone: isRemedialDone ? "success" : "warning",
      title: "Remedial actions complete",
      description: remedialDescription,
      action:
        remedial === "open"
          ? { label: "Remedial actions", to: "?tab=remedial-actions" }
          : undefined,
    },
    {
      icon: pendingReportId ? Check : TriangleAlert,
      tone: pendingReportId ? "success" : "warning",
      title: "New inspection report submitted with the dated tag photo",
      description: pendingReportId
        ? `Report ${pendingReportId} is waiting.`
        : "Not yet. The gang submits it from the Inspect tab on their tablet.",
      action: pendingReportId
        ? { label: "Review it now", to: "?tab=reports-to-review" }
        : undefined,
    },
    {
      icon: TriangleAlert,
      tone: "warning",
      title: "You mark the report Pass",
      description: "Do Not Use clears automatically when the report passes.",
    },
  ];
};

// CMP CMP CMP
const DoNotUseTab = () => {
  // VARS
  const [items, setItems] = useState(DO_NOT_USE_ITEMS);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const flagged = new Set(items.map(({ scaffold }) => scaffold));
  const scaffoldOptions = INSPECTION_REGISTER.filter(
    ({ scaffold }) => !flagged.has(scaffold),
  ).map(({ scaffold, site }) => ({
    value: scaffold,
    label: `${scaffold} · ${site}`,
  }));

  // FUNCTIONS
  // TODO: save the Do Not Use flag and its audited reason through the API
  const handleSetDoNotUse = ({ scaffold, reason }: DoNotUseValues) => {
    const row = INSPECTION_REGISTER.find(
      (entry) => entry.scaffold === scaffold,
    );
    if (!row) return;

    setItems((current) => [
      ...current,
      {
        scaffold,
        site: row.site,
        since: TODAY,
        reason,
        owner: GANG_LEADS[row.gang] ?? row.gang,
        remedial: "none",
      },
    ]);
    toast.add({
      type: "warning",
      title: `${scaffold} set to Do Not Use. Audited.`,
    });
  };

  // JSX JSX JSX
  return (
    <PageFlexCol>
      <PageHeader
        pageHeading="Do Not Use"
        pageDescription="Set when an inspection fails or is overdue. It shows on the register, dashboards and the gang's tablet. It clears only when a new inspection report is marked Pass."
        pageHeaderRightSection={
          <Button
            variant="destructive"
            leftIcon={<TriangleAlert />}
            disabled={scaffoldOptions.length === 0}
            onClick={() => setIsDialogOpen(true)}
          >
            Set Do Not Use
          </Button>
        }
      />

      <div className="flex flex-col gap-6">
        {items.length === 0 && (
          <Alert variant="success">
            <Check />
            <AlertDescription>
              <b>No scaffold is flagged Do Not Use.</b>
            </AlertDescription>
          </Alert>
        )}

        {items.map((item) => (
          <div key={item.scaffold} className="flex flex-col gap-3">
            <Alert variant="destructive">
              <TriangleAlert />
              <AlertDescription>
                <b>
                  {item.scaffold} · {item.site}
                </b>
                <br />
                DO NOT USE since {item.since} ({item.reason})
              </AlertDescription>
            </Alert>

            <SectionCard title={`To clear ${item.scaffold}`} icon={Shield}>
              <ItemsList items={getClearingSteps(item)} />
            </SectionCard>
          </div>
        ))}
      </div>

      <SetDoNotUseDialog
        isOpen={isDialogOpen}
        scaffoldOptions={scaffoldOptions}
        onClose={() => setIsDialogOpen(false)}
        onSubmit={handleSetDoNotUse}
      />
    </PageFlexCol>
  );
};

export default DoNotUseTab;

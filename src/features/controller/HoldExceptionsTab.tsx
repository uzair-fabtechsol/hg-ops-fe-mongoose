// IMPORTS
import { Lock, Plus, Users } from "lucide-react";
import { useState } from "react";

import AppTable from "@/components/common/AppTable";
import CardGrid from "@/components/common/CardGrid";
import PageFlexCol from "@/components/common/PageFlexCol";
import PageHeader from "@/components/common/PageHeader";
import SectionCard from "@/components/common/SectionCard";
import StatCard from "@/components/common/StatCard";
import StatusBadge from "@/components/common/StatusBadge";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { INITIAL_HOLDS } from "@/dummy-data/controller/holds";
import { INSPECTION_REGISTER } from "@/dummy-data/controller/inspectionRegister";
import type { Hold, HoldType, HoldValues } from "@/types/controller";
import type { AppTableColumn, StatusBadgeItem } from "@/types/ui";
import { formatShortDate } from "@/utils/date";

import AddHoldDialog from "./AddHoldDialog";

// CONSTANTS
const HOLD_TYPE_BADGES: Record<HoldType, StatusBadgeItem> = {
  "extended-hire": { label: "Extended hire", tone: "warning" },
  "other-contractor": { label: "Other contractor", tone: "neutral" },
};

// Sample "today" used for the "added by" text of a new hold
const TODAY = "20 Oct";

// CMP CMP CMP
const HoldExceptionsTab = () => {
  // VARS
  const [holds, setHolds] = useState(INITIAL_HOLDS);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const countType = (type: HoldType) =>
    holds.filter((hold) => hold.type === type).length;

  const held = new Set(holds.map(({ scaffold }) => scaffold));
  const scaffoldOptions = INSPECTION_REGISTER.filter(
    ({ scaffold }) => !held.has(scaffold),
  ).map(({ scaffold, site }) => ({
    value: scaffold,
    label: `${scaffold} · ${site}`,
  }));

  // FUNCTIONS
  // TODO: save and release holds through the API once the backend is available
  const handleRelease = (scaffold: string) => {
    setHolds((current) => current.filter((hold) => hold.scaffold !== scaffold));
    toast.add({
      type: "success",
      title: "Hold released. Back in strike review.",
    });
  };

  const handleAddHold = ({ scaffold, type, reason, until }: HoldValues) => {
    const row = INSPECTION_REGISTER.find(
      (entry) => entry.scaffold === scaffold,
    );
    if (!row) return;

    const holdType = type as HoldType;
    const date = formatShortDate(until);

    setHolds((current) => [
      ...current,
      {
        scaffold,
        site: row.site.replace(", Leeds", ""),
        type: holdType,
        reason,
        until: holdType === "other-contractor" ? `Review ${date}` : date,
        addedBy: `Controller, ${TODAY}`,
      },
    ]);
    toast.add({ type: "success", title: "Hold saved. Strike blocked." });
  };

  const columns: AppTableColumn<Hold>[] = [
    {
      key: "scaffold",
      label: "Scaffold",
      render: ({ scaffold }) => (
        <span className="font-semibold">{scaffold}</span>
      ),
    },
    { key: "site", label: "Site" },
    {
      key: "type",
      label: "Type",
      render: ({ type }) => <StatusBadge {...HOLD_TYPE_BADGES[type]} />,
    },
    { key: "reason", label: "Reason" },
    { key: "until", label: "Until" },
    { key: "addedBy", label: "Added by" },
    {
      key: "action",
      label: "",
      align: "right",
      render: ({ scaffold }) => (
        <Button variant="outline" onClick={() => handleRelease(scaffold)}>
          Release
        </Button>
      ),
    },
  ];

  // JSX JSX JSX
  return (
    <PageFlexCol>
      <PageHeader
        pageHeading="Hold exceptions"
        pageDescription="Approved extended hire or another contractor still using the scaffold. A hold stops a strike."
        pageHeaderRightSection={
          <Button
            leftIcon={<Plus />}
            disabled={scaffoldOptions.length === 0}
            onClick={() => setIsDialogOpen(true)}
          >
            Add hold
          </Button>
        }
      />

      <div className="flex flex-col gap-4">
        <CardGrid columns={3}>
          <StatCard
            label="Active holds"
            value={holds.length}
            icon={Lock}
            description="strike blocked"
          />
          <StatCard
            label="Extended hire"
            value={countType("extended-hire")}
            icon={Lock}
            description="client approved"
          />
          <StatCard
            label="Other contractor"
            value={countType("other-contractor")}
            icon={Users}
            description="still working"
          />
        </CardGrid>

        <SectionCard title="Active holds" icon={Lock}>
          <AppTable columns={columns} data={holds} />
        </SectionCard>
      </div>

      <AddHoldDialog
        isOpen={isDialogOpen}
        scaffoldOptions={scaffoldOptions}
        onClose={() => setIsDialogOpen(false)}
        onSubmit={handleAddHold}
      />
    </PageFlexCol>
  );
};

export default HoldExceptionsTab;

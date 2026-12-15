// IMPORTS
import { Check, Clock, ListChecks, TriangleAlert } from "lucide-react";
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
import { REMEDIAL_ACTIONS } from "@/dummy-data/controller/remedialActions";
import type { RemedialAction, RemedialStatus } from "@/types/controller";
import type { AppTableColumn, StatusBadgeItem } from "@/types/ui";

// CONSTANTS
const STATUS_BADGES: Record<RemedialStatus, StatusBadgeItem> = {
  open: { label: "Open", tone: "danger" },
  fixed: { label: "Fixed", tone: "warning" },
  closed: { label: "Closed", tone: "success" },
};

// CMP CMP CMP
const RemedialActionsTab = () => {
  // VARS
  const [actions, setActions] = useState(REMEDIAL_ACTIONS);

  const countStatus = (status: RemedialStatus) =>
    actions.filter((action) => action.status === status).length;

  // FUNCTIONS
  // TODO: save the remedial action through the API once the backend is available
  const handleMarkFixed = (reportId: string) => {
    setActions((current) =>
      current.map((action) =>
        action.reportId === reportId ? { ...action, status: "fixed" } : action,
      ),
    );
    toast.add({
      type: "success",
      title: "Marked fixed. The gang now submits a new inspection report.",
    });
  };

  const columns: AppTableColumn<RemedialAction>[] = [
    {
      key: "scaffold",
      label: "Scaffold",
      render: ({ scaffold, site }) => (
        <div className="flex flex-col">
          <span className="font-semibold">{scaffold}</span>
          <span className="text-muted-foreground">{site}</span>
        </div>
      ),
    },
    {
      key: "findings",
      label: "What failed",
      render: ({ findings, failedItems }) => (
        <div className="flex flex-col">
          <span>{findings}</span>
          <span className="text-muted-foreground">
            {failedItems.join(", ")}
          </span>
        </div>
      ),
    },
    { key: "owner", label: "Owner" },
    { key: "failedOn", label: "Failed on" },
    {
      key: "status",
      label: "Status",
      render: ({ status }) => <StatusBadge {...STATUS_BADGES[status]} />,
    },
    {
      key: "followUp",
      label: "Follow-up inspection",
      render: ({ status, hasFollowUpToReview }) => {
        if (status === "closed") {
          return <StatusBadge label="Passed" tone="success" />;
        }

        if (hasFollowUpToReview) {
          return <Button to="?tab=reports-to-review">Review report</Button>;
        }

        return <StatusBadge label="Not yet" tone="neutral" />;
      },
    },
    {
      key: "action",
      label: "",
      align: "right",
      render: ({ reportId, status }) =>
        status === "open" && (
          <Button variant="outline" onClick={() => handleMarkFixed(reportId)}>
            Mark fixed
          </Button>
        ),
    },
  ];

  // JSX JSX JSX
  return (
    <PageFlexCol>
      <PageHeader
        pageHeading="Remedial actions"
        pageDescription="Every failed inspection creates an action for the gang that owns the scaffold. Do Not Use stays until a new inspection report passes."
      />

      <CardGrid columns={3}>
        <StatCard
          label="Open"
          value={countStatus("open")}
          icon={TriangleAlert}
          description="awaiting a fix"
        />
        <StatCard
          label="Fixed, awaiting re-inspection"
          value={countStatus("fixed")}
          icon={Clock}
          description="a passed inspection report is needed"
        />
        <StatCard
          label="Closed"
          value={countStatus("closed")}
          icon={Check}
          description="passed re-inspection"
        />
      </CardGrid>

      <SectionCard title="Failed inspections" icon={ListChecks}>
        <AppTable columns={columns} data={actions} />
      </SectionCard>
    </PageFlexCol>
  );
};

export default RemedialActionsTab;

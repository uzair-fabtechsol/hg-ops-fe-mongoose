// IMPORTS
import { Check, Clock, Flag, Lock, TriangleAlert } from "lucide-react";

import AppTable from "@/components/common/AppTable";
import CardGrid from "@/components/common/CardGrid";
import PageFlexCol from "@/components/common/PageFlexCol";
import PageHeader from "@/components/common/PageHeader";
import SectionCard from "@/components/common/SectionCard";
import StatCard from "@/components/common/StatCard";
import StatusBadge from "@/components/common/StatusBadge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { STRIKE_REVIEW } from "@/dummy-data/controller/strikeReview";
import type { StrikeReviewRow, StrikeStatus } from "@/types/controller";
import type { AppTableColumn, StatusBadgeItem } from "@/types/ui";

// CONSTANTS
const STATUS_BADGES: Record<StrikeStatus, StatusBadgeItem> = {
  awaiting: { label: "Awaiting review", tone: "warning" },
  blocked: { label: "Blocked", tone: "danger" },
  authorised: { label: "Authorised: with the gang", tone: "neutral" },
  struck: { label: "Struck", tone: "success" },
};

const COLUMNS: AppTableColumn<StrikeReviewRow>[] = [
  {
    key: "scaffold",
    label: "Scaffold",
    render: ({ scaffold }) => <span className="font-semibold">{scaffold}</span>,
  },
  {
    key: "site",
    label: "Site",
    render: ({ site, roofingJob }) => (
      <div className="flex flex-col">
        <span>{site}</span>
        <span className="text-muted-foreground">{roofingJob}</span>
      </div>
    ),
  },
  { key: "roofingCompleted", label: "Roofing completed" },
  { key: "placed", label: "Placed" },
  {
    key: "hold",
    label: "Holds",
    render: ({ hold }) =>
      hold ? (
        <StatusBadge label={hold} tone="danger" />
      ) : (
        <StatusBadge label="None found" tone="success" />
      ),
  },
  {
    key: "status",
    label: "Status",
    render: ({ status }) => <StatusBadge {...STATUS_BADGES[status]} />,
  },
  {
    key: "action",
    label: "",
    align: "right",
    render: ({ scaffold, status }) =>
      status === "awaiting" ? (
        <Button to={`/controller/scaffolds/${scaffold}/strike`}>
          Review and authorise
        </Button>
      ) : (
        <Button
          to={`/controller/scaffolds/${scaffold}/strike`}
          variant="outline"
        >
          Open
        </Button>
      ),
  },
];

// CMP CMP CMP
const StrikeReviewTab = () => {
  // VARS
  const countStatus = (status: StrikeStatus) =>
    STRIKE_REVIEW.filter((row) => row.status === status).length;

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <PageFlexCol>
      <PageHeader
        pageHeading="Off-hire / strike review"
        pageDescription="Roofing is complete on these sites. The gang tablet places a scaffold here when its last roofing job closes. Strike is never automatic: you check holds, then authorise."
        pageHeaderRightSection={
          <Button
            to="?tab=hold-exceptions"
            variant="outline"
            leftIcon={<Lock />}
          >
            Hold exceptions
          </Button>
        }
      />

      <div className="flex flex-col gap-4">
        <CardGrid columns={3}>
          <StatCard
            label="Awaiting review"
            value={countStatus("awaiting")}
            icon={Clock}
            description="placed when roofing closed"
          />
          <StatCard
            label="Blocked"
            value={countStatus("blocked")}
            icon={TriangleAlert}
            description="hold or Do Not Use"
          />
          <StatCard
            label="Authorised or struck"
            value={countStatus("authorised") + countStatus("struck")}
            icon={Check}
            description={`${countStatus("authorised")} with the gang, ${countStatus("struck")} struck`}
          />
        </CardGrid>

        <SectionCard title="Waiting for a strike decision" icon={Flag}>
          <AppTable columns={COLUMNS} data={STRIKE_REVIEW} />
        </SectionCard>

        <Alert>
          <Flag />
          <AlertDescription>
            After you authorise, the gang operative taps <b>Mark Dismantled</b>{" "}
            on their tablet. Billing for the hire period stops at that point.
          </AlertDescription>
        </Alert>
      </div>
    </PageFlexCol>
  );
};

export default StrikeReviewTab;

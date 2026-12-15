// IMPORTS
import { useState } from "react";

import ItemsList from "@/components/common/ItemsList";
import PageFlexCol from "@/components/common/PageFlexCol";
import PageHeader from "@/components/common/PageHeader";
import StatusBadge from "@/components/common/StatusBadge";
import SegmentedToggle from "@/components/common/SegmentedToggle";
import { Card, CardContent } from "@/components/ui/card";
import { ACTIVITY_FEED } from "@/dummy-data/director/activityFeed";
import type { ActivityFeedFilter } from "@/types/director";

// CONSTANTS
const FILTER_OPTIONS: { value: ActivityFeedFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "roofing", label: "Roofing" },
  { value: "scaffolding", label: "Scaffolding" },
  { value: "alerts", label: "Alerts only" },
];

// CMP CMP CMP
const LiveOperationsActivityFeedTab = () => {
  // VARS
  const [filter, setFilter] = useState<ActivityFeedFilter>("all");

  const items = ACTIVITY_FEED.filter(({ company, isAlert }) => {
    if (filter === "all") return true;
    if (filter === "alerts") return isAlert;
    return company === filter;
  });

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <PageFlexCol>
      <PageHeader
        pageHeading="Activity feed"
        pageDescription="Newest first. Open any item for the full job history."
        pageHeaderRightSection={
          <StatusBadge label="Updating live" tone="success" />
        }
      />

      <div className="flex flex-col gap-4">
        <SegmentedToggle
          options={FILTER_OPTIONS}
          value={filter}
          onChange={setFilter}
          ariaLabel="Filter the activity feed"
        />

        <Card className="rounded-lg">
          <CardContent>
            <ItemsList items={items} />
          </CardContent>
        </Card>
      </div>
    </PageFlexCol>
  );
};

export default LiveOperationsActivityFeedTab;

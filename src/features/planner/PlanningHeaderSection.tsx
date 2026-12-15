// IMPORTS
import { List } from "lucide-react";

import PageHeader from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import type { PlanningGroupBy, PlanningRange } from "@/types/planner";

import PlanningGroupByToggle from "./PlanningGroupByToggle";
import PlanningRangeToggle from "./PlanningRangeToggle";

// TYPES
type PlanningHeaderSectionProps = {
  range: PlanningRange;
  onRangeChange: (range: PlanningRange) => void;
  groupBy: PlanningGroupBy;
  onGroupByChange: (groupBy: PlanningGroupBy) => void;
};

// CMP CMP CMP
const PlanningHeaderSection = ({
  range,
  onRangeChange,
  groupBy,
  onGroupByChange,
}: PlanningHeaderSectionProps) => {
  // VARS

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <PageHeader
      pageHeading="Planning board"
      pageDescription="Give each unallocated job a gang and a day. It appears against both gang members straight away."
      pageHeaderRightSection={
        <div className="flex flex-wrap items-center justify-end gap-3">
          <PlanningRangeToggle range={range} onRangeChange={onRangeChange} />
          <PlanningGroupByToggle
            groupBy={groupBy}
            onGroupByChange={onGroupByChange}
          />
          <Button to="/planner/jobs" variant="outline">
            <List /> Jobs list
          </Button>
        </div>
      }
    />
  );
};

export default PlanningHeaderSection;

// IMPORTS
import SegmentedToggle from "@/components/common/SegmentedToggle";
import type { PlanningGroupBy } from "@/types/planner";

// TYPES
type PlanningGroupByToggleProps = {
  groupBy: PlanningGroupBy;
  onGroupByChange: (groupBy: PlanningGroupBy) => void;
};

// CONSTANTS
const GROUP_BY_OPTIONS: { value: PlanningGroupBy; label: string }[] = [
  { value: "gang", label: "By gang" },
  { value: "person", label: "By person" },
];

// CMP CMP CMP
const PlanningGroupByToggle = ({
  groupBy,
  onGroupByChange,
}: PlanningGroupByToggleProps) => {
  // VARS

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <SegmentedToggle
      options={GROUP_BY_OPTIONS}
      value={groupBy}
      onChange={onGroupByChange}
      ariaLabel="Group board by"
    />
  );
};

export default PlanningGroupByToggle;

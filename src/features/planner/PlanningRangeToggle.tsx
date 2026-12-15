// IMPORTS
import SegmentedToggle from "@/components/common/SegmentedToggle";
import type { PlanningRange } from "@/types/planner";

// TYPES
type PlanningRangeToggleProps = {
  range: PlanningRange;
  onRangeChange: (range: PlanningRange) => void;
};

// CONSTANTS
const RANGE_OPTIONS: { value: PlanningRange; label: string }[] = [
  { value: "week", label: "Week" },
  { value: "day", label: "Day" },
  { value: "month", label: "Month" },
];

// CMP CMP CMP
const PlanningRangeToggle = ({
  range,
  onRangeChange,
}: PlanningRangeToggleProps) => {
  // VARS

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <SegmentedToggle
      options={RANGE_OPTIONS}
      value={range}
      onChange={onRangeChange}
      ariaLabel="Board range"
    />
  );
};

export default PlanningRangeToggle;

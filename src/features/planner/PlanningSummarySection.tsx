// IMPORTS
import CardGrid from "@/components/common/CardGrid";
import StatCard from "@/components/common/StatCard";
import { PLANNING_SUMMARY } from "@/dummy-data/planner/planningSummary";

// CMP CMP CMP
const PlanningSummarySection = () => {
  // VARS

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <CardGrid columns={4}>
      {PLANNING_SUMMARY.map((item) => (
        <StatCard key={item.label} {...item} />
      ))}
    </CardGrid>
  );
};

export default PlanningSummarySection;

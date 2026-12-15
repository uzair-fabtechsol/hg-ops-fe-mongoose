// IMPORTS
import CardGrid from "@/components/common/CardGrid";
import StatCard from "@/components/common/StatCard";
import { DASHBOARD_STATS } from "@/dummy-data/controller/dashboardStats";

// CMP CMP CMP
const DashboardStatCardsSection = () => {
  // VARS

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <CardGrid columns={4}>
      {DASHBOARD_STATS.map((item) => (
        <StatCard key={item.label} {...item} />
      ))}
    </CardGrid>
  );
};

export default DashboardStatCardsSection;

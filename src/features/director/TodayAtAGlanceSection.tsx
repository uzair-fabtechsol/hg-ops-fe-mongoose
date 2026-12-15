// IMPORTS
import CardGrid from "@/components/common/CardGrid";
import PageSection from "@/components/common/PageSection";
import StatCard from "@/components/common/StatCard";
import StatusBadge from "@/components/common/StatusBadge";
import { TODAY_AT_A_GLANCE } from "@/dummy-data/director/todayAtAGlance";

// CMP CMP CMP
const TodayAtAGlanceSection = () => {
  // VARS

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <PageSection
      title="Today at a glance"
      description="live work, backlog and deadlines"
    >
      <CardGrid columns={5}>
        {TODAY_AT_A_GLANCE.map((item) => (
          <StatCard key={item.label} {...item} />
        ))}
      </CardGrid>

      <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
        <StatusBadge label="Red" tone="danger" />
        <span>
          urgent: an emergency, deadline or overdue job still has no gang.
        </span>
        <StatusBadge label="Amber" tone="warning" />
        <span>waiting for a gang, nothing urgent yet.</span>
      </div>
    </PageSection>
  );
};

export default TodayAtAGlanceSection;

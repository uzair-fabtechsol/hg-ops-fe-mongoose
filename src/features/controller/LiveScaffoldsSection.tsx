// IMPORTS
import { Check, Layers } from "lucide-react";

import CardGrid from "@/components/common/CardGrid";
import ItemsList from "@/components/common/ItemsList";
import PageSection from "@/components/common/PageSection";
import SectionCard from "@/components/common/SectionCard";
import StackedBar from "@/components/common/StackedBar";
import StatCard from "@/components/common/StatCard";
import { Button } from "@/components/ui/button";
import {
  BEING_ERECTED_NOW,
  HANDED_OVER_THIS_WEEK,
  LIVE_SCAFFOLD_RATIO,
  LIVE_SCAFFOLD_STATS,
} from "@/dummy-data/controller/liveScaffolds";

// CMP CMP CMP
const LiveScaffoldsSection = () => {
  // VARS

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <PageSection
      id="live-scaffolds"
      title="Live scaffolds"
      description="live erections compared with scaffolds that need dismantling"
    >
      <CardGrid columns={2}>
        {LIVE_SCAFFOLD_STATS.map((item) => (
          <StatCard key={item.label} {...item} />
        ))}
      </CardGrid>

      <StackedBar segments={LIVE_SCAFFOLD_RATIO} />

      <CardGrid columns={2}>
        <SectionCard
          title="Being erected now"
          icon={Layers}
          action={
            <span className="text-muted-foreground">
              {BEING_ERECTED_NOW.length} live
            </span>
          }
        >
          <ItemsList items={BEING_ERECTED_NOW} />
          <p className="mt-3 text-muted-foreground">
            When the gang finishes, record the handover and attach the NASC
            sheet.
          </p>
        </SectionCard>

        <SectionCard
          title="Handed over this week"
          icon={Check}
          action={<span className="text-muted-foreground">11 · billable</span>}
        >
          <ItemsList items={HANDED_OVER_THIS_WEEK} />
          <Button
            to="/controller/weekly-billing"
            variant="link"
            className="px-0"
          >
            All 11 are in this week's billing batch →
          </Button>
        </SectionCard>
      </CardGrid>
    </PageSection>
  );
};

export default LiveScaffoldsSection;

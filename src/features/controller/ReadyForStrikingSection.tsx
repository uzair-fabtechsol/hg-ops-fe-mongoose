// IMPORTS
import { Flag } from "lucide-react";

import PageSection from "@/components/common/PageSection";
import SectionCard from "@/components/common/SectionCard";
import StatusBadge from "@/components/common/StatusBadge";
import { Button } from "@/components/ui/button";
import { READY_FOR_STRIKING } from "@/dummy-data/controller/readyForStriking";

import ReadyForStrikingRow from "./ReadyForStrikingRow";

// CMP CMP CMP
const ReadyForStrikingSection = () => {
  // VARS

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <PageSection
      id="ready-for-striking"
      title="Ready for striking / dismantling"
      description="6 need striking"
    >
      <SectionCard
        title="Scaffolds to strike"
        icon={Flag}
        action={
          <Button to="/controller/strike-review" variant="link">
            Open strike review →
          </Button>
        }
      >
        <div className="flex flex-col gap-2">
          {READY_FOR_STRIKING.map((item) => (
            <ReadyForStrikingRow key={item.title} {...item} />
          ))}
        </div>

        <p className="mt-3 flex flex-wrap items-center gap-2 text-muted-foreground">
          <StatusBadge label="Red" tone="danger" />
          every scaffold that needs striking. A strike is never automatic: you
          authorise it, then the gang taps Mark Dismantled. The on-hold row is
          not counted in the 6.
        </p>
      </SectionCard>
    </PageSection>
  );
};

export default ReadyForStrikingSection;

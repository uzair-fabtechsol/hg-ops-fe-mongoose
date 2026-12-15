// IMPORTS
import { CircleHelp, Download } from "lucide-react";

import HelpTopicCard from "@/components/common/HelpTopicCard";
import ItemsList from "@/components/common/ItemsList";
import PageFlexCol from "@/components/common/PageFlexCol";
import PageHeader from "@/components/common/PageHeader";
import SectionCard from "@/components/common/SectionCard";
import {
  COMMON_QUESTIONS,
  HELP_TOPICS,
  INSTALL_STEPS,
} from "@/dummy-data/surveys/help";
import type { ItemsListItem } from "@/types/ui";

// CONSTANTS
const INSTALL_ITEMS: ItemsListItem[] = INSTALL_STEPS.map((step, index) => ({
  ...step,
  tag: String(index + 1),
}));

// CMP CMP CMP
const Help = () => {
  // VARS

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <PageFlexCol>
      <PageHeader
        pageHeading="Help & install"
        pageDescription="Quick answers for the Roofing Operative Leader."
      />

      <div className="flex flex-col gap-3">
        {HELP_TOPICS.map((topic) => (
          <HelpTopicCard key={topic.title} topic={topic} />
        ))}
      </div>

      <SectionCard title="Common questions" icon={CircleHelp}>
        <ItemsList items={COMMON_QUESTIONS} />
      </SectionCard>

      <SectionCard title="Install on this tablet" icon={Download}>
        <ItemsList items={INSTALL_ITEMS} />
      </SectionCard>
    </PageFlexCol>
  );
};

export default Help;

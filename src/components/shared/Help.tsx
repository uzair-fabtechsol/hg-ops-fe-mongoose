// IMPORTS
import { CircleHelp, Download } from "lucide-react";

import HelpTopicCard from "@/components/common/HelpTopicCard";
import ItemsList from "@/components/common/ItemsList";
import PageFlexCol from "@/components/common/PageFlexCol";
import PageHeader from "@/components/common/PageHeader";
import SectionCard from "@/components/common/SectionCard";
import type { HelpItem, HelpTopic, ItemsListItem } from "@/types/ui";

// TYPES
type HelpProps = {
  // Who the answers are written for, for example "directors"
  audience: string;
  topics: HelpTopic[];
  questions: HelpItem[];
  installSteps: HelpItem[];
};

// Quick answers, common questions and how to install the app
// CMP CMP CMP
const Help = ({ audience, topics, questions, installSteps }: HelpProps) => {
  // VARS
  const installItems: ItemsListItem[] = installSteps.map((step, index) => ({
    ...step,
    tag: String(index + 1),
  }));

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <PageFlexCol>
      <PageHeader
        pageHeading="Help & install guide"
        pageDescription={`Quick answers for ${audience}.`}
      />

      <div className="flex flex-col gap-3">
        {topics.map((topic) => (
          <HelpTopicCard key={topic.title} topic={topic} />
        ))}
      </div>

      <SectionCard title="Common questions" icon={CircleHelp}>
        <ItemsList items={questions} />
      </SectionCard>

      <SectionCard title="Install on a tablet" icon={Download}>
        <ItemsList items={installItems} />
      </SectionCard>
    </PageFlexCol>
  );
};

export default Help;

// IMPORTS
import { ListChecks, MapPin, Shield } from "lucide-react";

import ItemsList from "@/components/common/ItemsList";
import KeyValueList from "@/components/common/KeyValueList";
import PageFlexCol from "@/components/common/PageFlexCol";
import SectionCard from "@/components/common/SectionCard";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  RAMS_QUESTIONS,
  RAMS_TEMPLATE_VERSION,
} from "@/dummy-data/admin/ramsTemplates";
import type { OperativeJob } from "@/types/operative";
import type { ItemsListItem } from "@/types/ui";

// TYPES
type JobRamsTabProps = {
  job: OperativeJob;
};

// CONSTANTS
const QUESTIONS = RAMS_QUESTIONS.roofing;

// TODO: read the RAMS answers of this job once the API is available
const CHECKLIST_ITEMS: ItemsListItem[] = QUESTIONS.map(
  ({ text, helpText, photo, isCritical }, index) => ({
    tag: String(index + 1),
    title: text,
    description: `${helpText || "No help text"}${photo ? " · photo asked" : ""}`,
    badge: isCritical
      ? { label: "Critical", tone: "danger" }
      : { label: "Standard", tone: "neutral" },
  }),
);

// CMP CMP CMP
const JobRamsTab = ({ job }: JobRamsTabProps) => {
  // VARS

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <PageFlexCol>
      <Alert variant="warning">
        <Shield />
        <AlertDescription>
          <b>RAMS not done yet</b>
          <br />
          Your Operative Leader answers the checklist before work starts on this
          job. You can read the questions below. Template v
          {RAMS_TEMPLATE_VERSION}.
        </AlertDescription>
      </Alert>

      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-2">
        <SectionCard title="Site-specific points" icon={MapPin}>
          <KeyValueList
            items={[
              { label: "Access", value: job.access },
              { label: "Scaffold", value: job.scaffold },
              { label: "Priority", value: job.priority },
            ]}
          />
        </SectionCard>

        <SectionCard title="How this works" icon={Shield}>
          <p className="text-muted-foreground">
            Questions come from the RAMS template set by the Administrator. A No
            to a critical question blocks the job and alerts the planners. Only
            your leader answers it; you are briefed from here.
          </p>
        </SectionCard>
      </div>

      <SectionCard
        title={`The checklist (${QUESTIONS.length} questions)`}
        icon={ListChecks}
      >
        <ItemsList items={CHECKLIST_ITEMS} />
      </SectionCard>
    </PageFlexCol>
  );
};

export default JobRamsTab;

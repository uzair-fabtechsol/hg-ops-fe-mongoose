// IMPORTS
import { File } from "lucide-react";
import { Fragment } from "react";

import KeyValueList from "@/components/common/KeyValueList";
import SectionCard from "@/components/common/SectionCard";
import { Badge } from "@/components/ui/badge";
import {
  Item,
  ItemContent,
  ItemGroup,
  ItemMedia,
  ItemSeparator,
  ItemTitle,
} from "@/components/ui/item";
import { PRIORITY_NAMES } from "@/constants/surveys";
import {
  SURVEY_INSTRUCTIONS_TEXT,
  SURVEY_STEPS,
} from "@/constants/surveyForms";
import type { UnallocatedJob } from "@/types/planner";

// TYPES
type SurveyInstructionsTabProps = {
  job: UnallocatedJob;
};

// CMP CMP CMP
const SurveyInstructionsTab = ({ job }: SurveyInstructionsTabProps) => {
  // VARS

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <SectionCard title="Job instructions" icon={File}>
      <div className="flex flex-col gap-4">
        <KeyValueList
          items={[
            { label: "Job", value: job.ref },
            { label: "Address", value: job.address },
            { label: "Priority", value: PRIORITY_NAMES[job.priority] },
            { label: "Deadline", value: job.deadlineLabel },
            { label: "Est. time", value: `${job.estimatedHours} h` },
          ]}
        />

        <p>{SURVEY_INSTRUCTIONS_TEXT}</p>

        <div className="flex flex-col gap-1">
          <h3 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
            How to survey this job
          </h3>
          <ItemGroup className="gap-0">
            {SURVEY_STEPS.map((step, index) => (
              <Fragment key={step}>
                {index > 0 && <ItemSeparator />}
                <Item className="px-0 py-3">
                  <ItemMedia>
                    <Badge variant="secondary">{index + 1}</Badge>
                  </ItemMedia>
                  <ItemContent>
                    <ItemTitle className="font-normal">{step}</ItemTitle>
                  </ItemContent>
                </Item>
              </Fragment>
            ))}
          </ItemGroup>
        </div>
      </div>
    </SectionCard>
  );
};

export default SurveyInstructionsTab;

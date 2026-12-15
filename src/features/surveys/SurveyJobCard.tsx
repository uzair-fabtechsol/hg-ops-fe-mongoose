// IMPORTS
import { ChevronRight } from "lucide-react";
import { Link } from "react-router";

import StatusBadge from "@/components/common/StatusBadge";
import { Badge } from "@/components/ui/badge";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item";
import { PRIORITY_NAMES, SURVEY_STATUS_BADGES } from "@/constants/surveys";
import type { UnallocatedJob } from "@/types/planner";
import type { SurveyStatus } from "@/types/surveys";

// TYPES
type SurveyJobCardProps = {
  job: UnallocatedJob;
  // Position in the list, starting at 1
  number: number;
  status: SurveyStatus;
};

// One job waiting for a survey. The whole card opens the survey of that job.
// CMP CMP CMP
const SurveyJobCard = ({ job, number, status }: SurveyJobCardProps) => {
  // VARS
  const { ref, address, priority, estimatedHours, deadlineLabel } = job;

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <Item
      variant="outline"
      className="bg-card p-4"
      render={<Link to={`/surveys/survey?job=${ref}`} />}
    >
      <ItemMedia>
        <Badge variant="secondary">{number}</Badge>
      </ItemMedia>

      <ItemContent className="gap-0.5">
        <ItemTitle className="font-semibold">
          {ref} · {address}
        </ItemTitle>
        <ItemDescription>
          {PRIORITY_NAMES[priority]} · {deadlineLabel} · est. {estimatedHours} h
        </ItemDescription>
      </ItemContent>

      <ItemActions>
        <StatusBadge {...SURVEY_STATUS_BADGES[status]} />
        <ChevronRight className="size-4 shrink-0" />
      </ItemActions>
    </Item>
  );
};

export default SurveyJobCard;

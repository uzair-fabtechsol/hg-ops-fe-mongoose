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
import type { OperativeJob } from "@/types/operative";

// TYPES
type OperativeJobCardProps = {
  job: OperativeJob;
  // Position in the day, starting at 1
  number: number;
};

// One job of the day. The whole card opens the job.
// CMP CMP CMP
const OperativeJobCard = ({ job, number }: OperativeJobCardProps) => {
  // VARS
  const { ref, address, client, title, slot } = job;

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <Item
      variant="outline"
      className="bg-card p-4"
      render={<Link to={`/operative/jobs?job=${ref}`} />}
    >
      <ItemMedia>
        <Badge variant="secondary">{number}</Badge>
      </ItemMedia>

      <ItemContent className="gap-0.5">
        <ItemTitle className="font-semibold">
          {ref} · {address}
        </ItemTitle>
        <ItemDescription>
          {client} · {title} · {slot} slot
        </ItemDescription>
      </ItemContent>

      <ItemActions>
        {/* TODO: show the live state of the job (live, paused, done, RAMS blocked) once the API is available */}
        <StatusBadge label="Scheduled" tone="neutral" />
        <ChevronRight className="size-4 shrink-0" />
      </ItemActions>
    </Item>
  );
};

export default OperativeJobCard;

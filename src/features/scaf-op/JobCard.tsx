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
import { cn } from "@/lib/utils";
import type { ScafOpJob, ScafOpJobState } from "@/types/scafOp";
import type { StatusBadgeItem } from "@/types/ui";

// TYPES
type JobCardProps = {
  job: ScafOpJob;
  // Position in the day, starting at 1
  number: number;
  // Another job is still open, so this one cannot start yet
  isLocked: boolean;
};

// CONSTANTS
const STATE_BADGES: Record<ScafOpJobState, StatusBadgeItem> = {
  sched: { label: "Not started", tone: "neutral" },
  live: { label: "In progress", tone: "success" },
  paused: { label: "Paused", tone: "warning" },
  finished: { label: "Awaiting sign-off", tone: "warning" },
  done: { label: "Closed", tone: "success" },
};

// One scaffold job of the day. The whole card opens the job.
// CMP CMP CMP
const JobCard = ({ job, number, isLocked }: JobCardProps) => {
  // VARS
  const { id, address, kind, client, slot, state } = job;
  const isErect = kind === "erect";

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <Item
      variant="outline"
      className={cn(
        "bg-card p-4",
        isLocked && "opacity-60",
        state === "live" && "border-primary ring-2 ring-primary/20",
        state === "done" && "opacity-75",
      )}
      render={<Link to={`/scaf-op/jobs/${id}`} />}
    >
      <ItemMedia>
        <Badge variant="secondary">{number}</Badge>
      </ItemMedia>

      <ItemContent className="gap-0.5">
        <ItemTitle className="font-semibold">
          {id} · {address}
        </ItemTitle>
        <ItemDescription>
          {isErect ? "Put up" : "Take down"} · {client} · {slot} slot
        </ItemDescription>
        {isLocked && (
          <ItemDescription className="font-semibold text-warning">
            Close the open job first.
          </ItemDescription>
        )}
      </ItemContent>

      <ItemActions>
        <StatusBadge
          label={isErect ? "Erect" : "Dismantle"}
          tone={isErect ? "success" : "warning"}
        />
        {isLocked && <StatusBadge label="Locked" tone="neutral" />}
        {!isLocked && <StatusBadge {...STATE_BADGES[state]} />}
        <ChevronRight className="size-4 shrink-0" />
      </ItemActions>
    </Item>
  );
};

export default JobCard;

// IMPORTS
import KeyValueList from "@/components/common/KeyValueList";
import StatusBadge from "@/components/common/StatusBadge";
import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import type { StatusTone, TeamCardItem } from "@/types/ui";

// CONSTANTS
const CARD_TONE_CLASSES: Record<StatusTone, string> = {
  neutral: "border-l-muted-foreground",
  success: "border-l-success",
  warning: "border-l-warning",
  danger: "border-l-destructive bg-danger-soft",
};

// Team summary: name, status, members, workload and a list of figures
// CMP CMP CMP
const TeamCard = ({ name, status, members, workload, stats }: TeamCardItem) => {
  // VARS

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <Card
      className={cn("rounded-lg border-l-4", CARD_TONE_CLASSES[status.tone])}
    >
      <CardHeader>
        <CardTitle className="text-lg font-bold">{name}</CardTitle>
        <CardAction>
          <StatusBadge {...status} />
        </CardAction>
      </CardHeader>

      <CardContent className="flex flex-col gap-3">
        <Separator />

        <p className="text-muted-foreground">{members}</p>

        <p className="text-xs text-muted-foreground">{workload}</p>

        <KeyValueList items={stats} />
      </CardContent>
    </Card>
  );
};

export default TeamCard;

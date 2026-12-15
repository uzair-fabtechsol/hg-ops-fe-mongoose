// IMPORTS
import StatusBadge from "@/components/common/StatusBadge";
import { Button } from "@/components/ui/button";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemTitle,
} from "@/components/ui/item";
import { LEFT_BORDER_TONE_CLASSES } from "@/constants/ui";
import { cn } from "@/lib/utils";
import type { ReadyForStrikingItem } from "@/types/controller";

// One scaffold waiting to be struck: bordered row with a coloured left edge, a status and one action
// CMP CMP CMP
const ReadyForStrikingRow = ({
  title,
  description,
  status,
  action,
}: ReadyForStrikingItem) => {
  // VARS

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <Item
      variant="outline"
      className={cn(
        "rounded-sm border-l-4 bg-card",
        LEFT_BORDER_TONE_CLASSES[status.tone],
      )}
    >
      <ItemContent className="gap-0.5">
        <ItemTitle className="font-semibold">{title}</ItemTitle>
        <ItemDescription>{description}</ItemDescription>
      </ItemContent>

      <ItemActions>
        <StatusBadge {...status} />
        <Button to={action.to} variant={action.primary ? "default" : "outline"}>
          {action.label}
        </Button>
      </ItemActions>
    </Item>
  );
};

export default ReadyForStrikingRow;

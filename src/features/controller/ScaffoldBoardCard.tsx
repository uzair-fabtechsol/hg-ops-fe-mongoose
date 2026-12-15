// IMPORTS
import StatusBadge from "@/components/common/StatusBadge";
import { Button } from "@/components/ui/button";
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemTitle,
} from "@/components/ui/item";
import { LEFT_BORDER_TONE_CLASSES } from "@/constants/ui";
import { cn } from "@/lib/utils";
import type { StatusBadgeItem, StatusTone } from "@/types/ui";

// TYPES
type ScaffoldBoardCardProps = {
  title: string;
  description: string;
  // Colours the left edge, for example red for an emergency
  tone?: StatusTone;
  // With onSelect the whole card is a button that can be picked
  onSelect?: () => void;
  isSelected?: boolean;
  status?: StatusBadgeItem;
  action?: { label: string; to: string };
};

// A job on the scaffold board: bordered card with a title, a description and an optional status and action
// CMP CMP CMP
const ScaffoldBoardCard = ({
  title,
  description,
  tone,
  onSelect,
  isSelected = false,
  status,
  action,
}: ScaffoldBoardCardProps) => {
  // VARS

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <Item
      variant="outline"
      size="sm"
      className={cn(
        "rounded-sm border-l-4 bg-card",
        tone && LEFT_BORDER_TONE_CLASSES[tone],
        isSelected && "ring-2 ring-primary-light",
      )}
      render={
        onSelect ? (
          <button type="button" onClick={onSelect} className="text-left" />
        ) : undefined
      }
    >
      <ItemContent className="gap-1">
        <ItemTitle className="font-semibold">{title}</ItemTitle>
        <ItemDescription>{description}</ItemDescription>

        {(status || action) && (
          <div className="mt-1 flex items-center justify-between gap-2">
            {status && <StatusBadge {...status} />}
            {action && (
              <Button to={action.to} variant="outline" size="sm">
                {action.label}
              </Button>
            )}
          </div>
        )}
      </ItemContent>
    </Item>
  );
};

export default ScaffoldBoardCard;

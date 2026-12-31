// IMPORTS
import { FilePlus2 } from "lucide-react";

import AppIcon from "@/components/common/AppIcon";
import StatusBadge from "@/components/common/StatusBadge";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item";
import { VARIATION_STATUS_BADGES } from "@/constants/jobVisit";
import { cn } from "@/lib/utils";
import type { VariationListItemProps } from "@/types/planner";
import { formatDateTime } from "@/utils/format";

// One variation in the list: choosing it shows its details beside the list
// CMP
const VariationListItem = ({
  variation,
  isSelected,
  onSelect,
}: VariationListItemProps) => {
  // VARS
  const { title, status, images, createdAt } = variation;

  // FUNCTIONS

  // JSX
  return (
    <Item
      variant="outline"
      className={cn(
        "cursor-pointer flex-nowrap bg-card text-left hover:bg-muted/50",
        isSelected && "border-primary bg-primary/5 hover:bg-primary/5",
      )}
      render={
        <button
          type="button"
          aria-pressed={isSelected}
          onClick={() => onSelect(variation._id)}
        />
      }
    >
      <ItemMedia variant={images[0] ? "image" : "icon"}>
        {images[0] ? (
          <img src={images[0]} alt="" loading="lazy" />
        ) : (
          <AppIcon icon={FilePlus2} />
        )}
      </ItemMedia>
      <ItemContent className="min-w-0">
        <ItemTitle>{title}</ItemTitle>
        <ItemDescription>{formatDateTime(createdAt)}</ItemDescription>
      </ItemContent>
      <ItemActions>
        <StatusBadge {...VARIATION_STATUS_BADGES[status]} />
      </ItemActions>
    </Item>
  );
};

export default VariationListItem;

// IMPORTS
import { ArrowRight } from "lucide-react";
import { Link } from "react-router";

import AppIcon from "@/components/common/AppIcon";
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item";
import { ICON_TONE_CLASSES } from "@/constants/ui";
import { cn } from "@/lib/utils";
import type { LinkCardItem } from "@/types/ui";

// A whole card that opens another page: icon, title, description and an arrow
// CMP
const LinkCard = ({
  title,
  description,
  icon: Icon,
  className,
  tone = "neutral",
  to,
  onClick,
}: LinkCardItem) => {
  // VARS

  // FUNCTIONS

  // JSX
  // With onClick the card is a button that stays on the page, otherwise it is a link
  return (
    <Item
      variant="outline"
      className={cn(
        "cursor-pointer bg-card p-4 transition-colors hover:bg-primary-light/10",
        className,
      )}
      render={
        onClick ? (
          <button
            type="button"
            onClick={onClick}
            className="w-full text-left"
          />
        ) : (
          <Link to={to ?? "#"} />
        )
      }
    >
      <ItemMedia
        variant="icon"
        className={cn("rounded-md p-2.5", ICON_TONE_CLASSES[tone])}
      >
        <AppIcon icon={Icon} inheritColor />
      </ItemMedia>

      <ItemContent className="gap-0.5">
        <ItemTitle className="font-semibold">{title}</ItemTitle>
        <ItemDescription>{description}</ItemDescription>
      </ItemContent>

      <AppIcon icon={ArrowRight} inheritColor className="size-4 shrink-0" />
    </Item>
  );
};

export default LinkCard;

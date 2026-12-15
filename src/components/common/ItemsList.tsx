// IMPORTS
import { Fragment } from "react";

import StatusBadge from "@/components/common/StatusBadge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemSeparator,
  ItemTitle,
} from "@/components/ui/item";
import { ICON_TONE_CLASSES } from "@/constants/ui";
import { cn } from "@/lib/utils";
import type { ItemsListItem } from "@/types/ui";

// TYPES
type ItemsListProps = {
  items: ItemsListItem[];
};

// Rows with an icon or a tag, a title, a description, and an optional status badge and action button
// CMP CMP CMP
const ItemsList = ({ items }: ItemsListProps) => {
  // VARS

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <ItemGroup className="gap-0">
      {items.map(
        (
          {
            title,
            description,
            icon: Icon,
            tone = "neutral",
            tag,
            badge,
            meta,
            action,
          },
          index,
        ) => (
          <Fragment key={title}>
            {index > 0 && <ItemSeparator />}
            <Item role="listitem" className="px-0 py-1">
              {Icon && (
                <ItemMedia
                  variant="icon"
                  className={cn("rounded-md p-2.5", ICON_TONE_CLASSES[tone])}
                >
                  <Icon />
                </ItemMedia>
              )}

              {tag && (
                <ItemMedia>
                  <Badge variant="secondary">{tag}</Badge>
                </ItemMedia>
              )}

              <ItemContent className="gap-0.5">
                <ItemTitle className="font-semibold">{title}</ItemTitle>
                <ItemDescription>{description}</ItemDescription>
              </ItemContent>

              {(badge || meta || action) && (
                <ItemActions>
                  {badge && <StatusBadge {...badge} />}
                  {meta && (
                    <span className="text-muted-foreground">{meta}</span>
                  )}
                  {action && (
                    <Button to={action.to} variant="outline">
                      {action.label}
                    </Button>
                  )}
                </ItemActions>
              )}
            </Item>
          </Fragment>
        ),
      )}
    </ItemGroup>
  );
};

export default ItemsList;

// IMPORTS
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item";
import { ICON_TONE_CLASSES } from "@/constants/ui";
import { cn } from "@/lib/utils";
import type { HelpTopic } from "@/types/ui";

// TYPES
type HelpTopicCardProps = {
  topic: HelpTopic;
};

// A short answer with an icon, a title and one line of text
// CMP CMP CMP
const HelpTopicCard = ({ topic }: HelpTopicCardProps) => {
  // VARS
  const { title, description, icon } = topic;
  const Icon = icon;

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <Item variant="outline" className="bg-card p-4">
      <ItemMedia
        variant="icon"
        className={cn("rounded-md p-2.5", ICON_TONE_CLASSES.neutral)}
      >
        <Icon />
      </ItemMedia>

      <ItemContent className="gap-0.5">
        <ItemTitle className="font-semibold">{title}</ItemTitle>
        <ItemDescription>{description}</ItemDescription>
      </ItemContent>
    </Item>
  );
};

export default HelpTopicCard;

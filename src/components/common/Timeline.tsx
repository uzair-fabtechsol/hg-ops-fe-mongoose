// IMPORTS
import { TIMELINE_DOT_CLASSES } from "@/constants/ui";
import { cn } from "@/lib/utils";
import type { TimelineProps } from "@/types/ui";

// Vertical list of events, each with a coloured dot on a connecting line
// CMP
const Timeline = ({ items }: TimelineProps) => {
  // VARS

  // FUNCTIONS

  // JSX
  return (
    <ol className="flex flex-col gap-5 border-l-2 pl-5">
      {items.map(({ title, description, tone = "neutral" }, index) => (
        // The position is part of the key, because two events can have the same title
        <li key={`${index}-${title}`} className="relative">
          <span
            className={cn(
              "absolute top-1 -left-[27px] size-3 rounded-full ring-3 ring-card",
              TIMELINE_DOT_CLASSES[tone],
            )}
          />
          <p className="font-semibold">{title}</p>
          <div className="text-muted-foreground">{description}</div>
        </li>
      ))}
    </ol>
  );
};

export default Timeline;

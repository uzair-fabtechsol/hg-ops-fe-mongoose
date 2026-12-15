// IMPORTS
import AppIcon from "@/components/common/AppIcon";
import {
  Card,
  CardHeader,
  CardTitle,
  CardAction,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { SectionCardProps } from "@/types/ui";

// Card with an icon, a title, an optional action and an optional footer. The body can be anything.
// CMP
const SectionCard = ({
  title,
  icon: Icon,
  action,
  footer,
  tone = "default",
  children,
}: SectionCardProps) => {
  // VARS

  // FUNCTIONS

  // JSX
  return (
    <Card
      className={cn(
        "rounded-sm",
        tone === "danger" && "border-destructive/40 bg-danger-soft",
      )}
    >
      <CardHeader>
        <CardTitle className="flex items-center gap-2 font-semibold">
          <AppIcon icon={Icon} className="size-4" />
          {title}
        </CardTitle>
        {action && <CardAction>{action}</CardAction>}
      </CardHeader>

      {/* Takes the spare height, so the footers of one row line up */}
      <CardContent className="grow">{children}</CardContent>

      {footer && (
        <CardFooter className="justify-end gap-2 rounded-b-sm">
          {footer}
        </CardFooter>
      )}
    </Card>
  );
};

export default SectionCard;

// IMPORTS
import AppIcon from "@/components/common/AppIcon";
import KeyValueList from "@/components/common/KeyValueList";
import StatusBadge from "@/components/common/StatusBadge";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { StatCardItem } from "@/types/ui";

// One headline number with a label, icon and optional details. Use it inside a CardGrid.
// CMP
const StatCard = ({
  label,
  value,
  icon: Icon,
  description,
  badges,
  details,
  link,
  children,
}: StatCardItem) => {
  // VARS

  // FUNCTIONS

  // JSX
  return (
    <Card className="rounded-sm border-t-2 border-t-primary">
      <CardHeader>
        <CardTitle className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
          {label}
        </CardTitle>
        <CardAction className="rounded-md bg-primary-light/15 p-2">
          <AppIcon icon={Icon} className="size-4" />
        </CardAction>
      </CardHeader>

      <CardContent className="flex flex-col gap-2">
        <p className="text-4xl font-bold text-primary-light">{value}</p>

        <p className="text-muted-foreground">{description}</p>

        {badges && (
          <div className="flex flex-wrap gap-2">
            {badges.map((badge) => (
              <StatusBadge key={badge.label} {...badge} />
            ))}
          </div>
        )}

        {details && <KeyValueList items={details} />}

        {link && (
          <a
            href={link.href}
            className={cn(
              buttonVariants({ variant: "link", size: "xs" }),
              "w-fit px-0",
            )}
          >
            {link.label}
          </a>
        )}

        {children}
      </CardContent>
    </Card>
  );
};

export default StatCard;

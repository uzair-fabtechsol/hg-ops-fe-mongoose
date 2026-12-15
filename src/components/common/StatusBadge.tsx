// IMPORTS
import { Badge } from "@/components/ui/badge";
import { STATUS_BADGE_VARIANTS } from "@/constants/ui";
import type { StatusBadgeItem } from "@/types/ui";

// Coloured status label with a dot in front of the text
// CMP
const StatusBadge = ({ label, tone }: StatusBadgeItem) => {
  // VARS

  // FUNCTIONS

  // JSX
  return (
    <Badge
      variant={STATUS_BADGE_VARIANTS[tone]}
      className="h-auto gap-1.5 rounded-[calc(var(--radius-sm)*0.5)] whitespace-normal"
    >
      <span className="size-1.5 shrink-0 rounded-full bg-current" />
      {label}
    </Badge>
  );
};

export default StatusBadge;

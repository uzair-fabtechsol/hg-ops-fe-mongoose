// IMPORTS
import KeyValueList from "@/components/common/KeyValueList";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { GangLimitsCardProps } from "@/types/admin";

// The size limits that the gang setting of one type puts on a new gang
// CMP
const GangLimitsCard = ({
  title,
  setting,
  isLoading,
  hasFailed,
  isSelected = false,
}: GangLimitsCardProps) => {
  // VARS
  const missingText = isLoading
    ? "Loading…"
    : hasFailed
      ? "Could not be loaded"
      : "Not set";

  // FUNCTIONS

  // JSX
  return (
    <Card
      size="sm"
      className={cn("rounded-sm", isSelected && "ring-3 ring-primary")}
    >
      <CardHeader>
        <CardTitle className="font-semibold">{title}</CardTitle>
      </CardHeader>

      <CardContent>
        <KeyValueList
          items={[
            {
              label: "Most people (leader included)",
              value: setting?.maxMembersPerGang ?? missingText,
            },
            {
              label: "Fewest people (leader included)",
              value: setting?.understaffedThreshold ?? missingText,
            },
          ]}
        />
      </CardContent>
    </Card>
  );
};

export default GangLimitsCard;

// IMPORTS
import { CalendarDays, Crown, UserRoundCheck } from "lucide-react";

import AppButton from "@/components/common/AppButton";
import AppIcon from "@/components/common/AppIcon";
import StatusBadge from "@/components/common/StatusBadge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import type { OperativeGangMemberCardProps } from "@/types/operative";
import { formatUtcDate, getInitials } from "@/utils/format";

// One person of the gang: who they are, whether they are away, who covers them, and the button that changes the cover
// CMP
const OperativeGangMemberCard = ({
  assignment,
  isLeader,
  onChangeCover,
}: OperativeGangMemberCardProps) => {
  // VARS
  const {
    userDetails,
    coverStatus,
    coverReason,
    coverStartDate,
    coverEndDate,
    coverUserDetails,
  } = assignment;
  const name = userDetails?.fullName ?? "Unknown user";
  const isAway = coverStatus !== "present";
  const isCovered = coverStatus === "covered";

  // FUNCTIONS

  // JSX
  return (
    <div className="flex flex-col gap-4 rounded-sm border bg-white p-4">
      <div className="flex items-center gap-4">
        <Avatar size="lg">
          <AvatarFallback className="bg-primary text-primary-foreground">
            {getInitials(name)}
          </AvatarFallback>
        </Avatar>

        <div className="flex min-w-0 flex-1 flex-col items-start gap-1">
          <span className="max-w-full truncate text-base font-semibold">
            {name}
          </span>
          <span className="font-mono text-xs text-muted-foreground">
            ID {userDetails?.employeeId ?? "–"}
          </span>
        </div>

        <div className="flex flex-col items-end gap-2">
          {isLeader && (
            <span className="flex items-center gap-1 text-xs font-semibold text-primary-light">
              <AppIcon icon={Crown} inheritColor className="size-3.5" />
              Leader
            </span>
          )}
          <StatusBadge
            label={
              coverStatus === "present"
                ? "Present"
                : isCovered
                  ? "Covered"
                  : "Not covered"
            }
            tone={
              coverStatus === "present"
                ? "success"
                : isCovered
                  ? "warning"
                  : "danger"
            }
          />
        </div>
      </div>

      {isAway && (
        <div className="flex flex-col gap-2 rounded-sm bg-muted p-3 text-sm">
          {isCovered && (
            <p>
              <span className="text-muted-foreground">Covered by </span>
              <b>{coverUserDetails?.fullName ?? "unknown user"}</b>
            </p>
          )}
          {coverReason && (
            <p>
              <span className="text-muted-foreground">Reason: </span>
              {coverReason}
            </p>
          )}
          {coverStartDate && (
            <p className="flex items-center gap-2 text-muted-foreground">
              <AppIcon icon={CalendarDays} className="size-4" />
              {formatUtcDate(coverStartDate)} –{" "}
              {coverEndDate
                ? formatUtcDate(coverEndDate)
                : "until further notice"}
            </p>
          )}
        </div>
      )}

      {onChangeCover && (
        <AppButton
          variant="outline"
          leftIcon={<AppIcon icon={UserRoundCheck} inheritColor />}
          onClick={onChangeCover}
        >
          Change cover
        </AppButton>
      )}
    </div>
  );
};

export default OperativeGangMemberCard;

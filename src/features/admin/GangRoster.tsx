// IMPORTS
import { Crown, UserRound } from "lucide-react";
import type { ReactNode } from "react";

import AppIcon from "@/components/common/AppIcon";
import StatusBadge from "@/components/common/StatusBadge";
import { cn } from "@/lib/utils";
import type { GangAssignment } from "@/response-types/gangResponseType";
import type { GangRosterProps } from "@/types/admin";
import { formatUtcDate } from "@/utils/format";

// HELPER FUNCTIONS
// Why and for how long someone is away. Empty while the person is present.
const getCoverText = ({
  coverStatus,
  coverReason,
  coverStartDate,
  coverEndDate,
}: GangAssignment) => {
  if (coverStatus === "present") return "";

  return [
    coverReason,
    coverStartDate && `from ${formatUtcDate(coverStartDate)}`,
    coverStartDate &&
      (coverEndDate
        ? `to ${formatUtcDate(coverEndDate)}`
        : "until further notice"),
  ]
    .filter(Boolean)
    .join(" ");
};

// One line of the roster: the leader or a member, their employee ID, and who covers them while they are away
const renderRosterRow = (
  assignment: GangAssignment,
  key: string,
  isLeader: boolean,
  showsCoverDetails: boolean,
  action?: ReactNode,
) => {
  const { userDetails, coverStatus, coverUserDetails } = assignment;
  const coverText = showsCoverDetails ? getCoverText(assignment) : "";

  return (
    <li
      key={key}
      className={cn(
        "flex items-center gap-3 px-3 py-2.5",
        isLeader && "bg-primary/10",
      )}
    >
      <AppIcon
        icon={isLeader ? Crown : UserRound}
        inheritColor
        className={cn(
          "size-4 shrink-0",
          isLeader ? "text-primary-light" : "text-muted-foreground",
        )}
      />
      <div className="flex min-w-0 flex-col items-start gap-1">
        <span
          className={cn("max-w-full truncate", isLeader && "font-semibold")}
        >
          {userDetails?.fullName ?? "Unknown user"}
          {isLeader && <span className="sr-only"> (leader)</span>}
        </span>
        {coverStatus !== "present" && (
          <StatusBadge
            label={
              coverStatus === "covered"
                ? `Covered by ${coverUserDetails?.fullName ?? "unknown user"}`
                : "Not covered"
            }
            tone={coverStatus === "covered" ? "warning" : "danger"}
          />
        )}
        {coverText && (
          <span className="text-xs text-muted-foreground">{coverText}</span>
        )}
      </div>
      <span className="ml-auto shrink-0 font-mono text-xs text-muted-foreground">
        {userDetails?.employeeId ?? "–"}
      </span>
      {action}
    </li>
  );
};

// The whole crew of a gang in one list, the leader first
// CMP
const GangRoster = ({
  leader,
  members,
  showsCoverDetails = false,
  leaderAction,
  memberAction,
}: GangRosterProps) => {
  // VARS

  // FUNCTIONS

  // JSX
  return (
    <ul className="divide-y overflow-hidden rounded-sm border">
      {renderRosterRow(leader, "leader", true, showsCoverDetails, leaderAction)}
      {/* NOTE: userDetails is null for a deleted user, so the position is the fallback key */}
      {members.map((member, index) =>
        renderRosterRow(
          member,
          member.userDetails?._id ?? `${index}`,
          false,
          showsCoverDetails,
          memberAction?.(member),
        ),
      )}
    </ul>
  );
};

export default GangRoster;

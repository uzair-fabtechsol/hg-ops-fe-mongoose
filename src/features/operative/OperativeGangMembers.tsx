// IMPORTS
import { Crown } from "lucide-react";

import AppIcon from "@/components/common/AppIcon";
import AppLoader from "@/components/common/AppLoader";
import StatusBadge from "@/components/common/StatusBadge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import { useGetGangDetails } from "@/hooks/gangHooks";
import type { GangAssignment } from "@/response-types/gangResponseType";
import type { OperativeGangMembersProps } from "@/types/operative";
import { getInitials } from "@/utils/format";

// The people of the gang the session acts for, the leader first, as one tile each
// CMP
const OperativeGangMembers = ({ gangId }: OperativeGangMembersProps) => {
  // VARS
  const { data, isPending } = useGetGangDetails(gangId ?? "");
  const gang = data?.data.gang;
  const people: { assignment: GangAssignment; isLeader: boolean }[] = gang
    ? [
        { assignment: gang.gangLeader, isLeader: true },
        ...gang.gangMembers.map((assignment) => ({
          assignment,
          isLeader: false,
        })),
      ]
    : [];

  // FUNCTIONS

  // JSX
  return (
    <Card>
      <CardContent className="flex flex-col gap-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold">
              {gang ? `Gang ${gang.gangCode}` : "My gang"}
            </h2>
            <p className="text-sm text-muted-foreground">Who is on your crew</p>
          </div>
          {gang && (
            <StatusBadge
              label={`${people.length} ${people.length === 1 ? "person" : "people"}`}
              tone="neutral"
            />
          )}
        </div>

        {gangId && isPending && <AppLoader />}
        {!gangId && (
          <p className="text-muted-foreground">This session has no gang.</p>
        )}

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {people.map(({ assignment, isLeader }, index) => {
            const { userDetails, coverStatus, coverUserDetails } = assignment;
            const name = userDetails?.fullName ?? "Unknown user";

            return (
              // NOTE: userDetails is null for a deleted user, so the position is the fallback key
              <div
                key={userDetails?._id ?? index}
                className="flex items-center gap-3 rounded-md border p-3"
              >
                <Avatar size="lg">
                  <AvatarFallback className="bg-primary text-primary-foreground">
                    {getInitials(name)}
                  </AvatarFallback>
                </Avatar>
                <div className="flex min-w-0 flex-col items-start gap-1">
                  <span className="max-w-full truncate font-semibold">
                    {name}
                  </span>
                  <span className="font-mono text-xs text-muted-foreground">
                    ID {userDetails?.employeeId ?? "–"}
                  </span>
                  {isLeader && (
                    <span className="flex items-center gap-1 text-xs font-semibold text-primary-light">
                      <AppIcon icon={Crown} inheritColor className="size-3" />
                      Leader
                    </span>
                  )}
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
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
};

export default OperativeGangMembers;

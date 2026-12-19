// IMPORTS
import { Crown, Pause, Play, Square } from "lucide-react";

import AppButton from "@/components/common/AppButton";
import AppIcon from "@/components/common/AppIcon";
import AppLoader from "@/components/common/AppLoader";
import StatusBadge from "@/components/common/StatusBadge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import { VISIT_TIMER_STATUS_BADGES } from "@/constants/operativeJob";
import type { GangAssignment } from "@/response-types/gangResponseType";
import type { OperativeGangMembersProps } from "@/types/operative";
import { formatVisitClock } from "@/utils/date";
import { getInitials } from "@/utils/format";
import {
  getTimerStatus,
  getWorkedMilliseconds,
  getWorkingUser,
} from "@/utils/visitTimer";

// The people of the gang, the leader first, as one tile each with their live timer
// CMP
const OperativeGangMembers = ({
  gang,
  isLoading,
  visit,
  now,
  canChangeTimers,
  isTimerPending,
  actions,
}: OperativeGangMembersProps) => {
  // VARS
  const people: { assignment: GangAssignment; isLeader: boolean }[] = gang
    ? [
        { assignment: gang.gangLeader, isLeader: true },
        ...gang.gangMembers.map((assignment) => ({
          assignment,
          isLeader: false,
        })),
      ]
    : [];
  const canChange =
    canChangeTimers && visit?.status === "planned" && !isTimerPending;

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

        {isLoading && <AppLoader />}

        <div className="grid grid-cols-1 gap-3">
          {people.map(({ assignment, isLeader }, index) => {
            const { userDetails, coverStatus, coverUserDetails } = assignment;
            const name = userDetails?.fullName ?? "Unknown user";
            const workingUser = getWorkingUser(assignment);
            const timeSheet = visit?.visitTimeSheet?.find(
              (sheet) => sheet.userId === workingUser?._id,
            );
            const status = getTimerStatus(timeSheet);
            const badge = VISIT_TIMER_STATUS_BADGES[status];

            return (
              // NOTE: userDetails is null for a deleted user, so the position is the fallback key
              <div
                key={userDetails?._id ?? index}
                className="flex flex-col gap-3 rounded-md border p-3"
              >
                <div className="flex items-center gap-3">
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

                {workingUser && visit && (
                  <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-3">
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-xl font-bold tabular-nums">
                        {formatVisitClock(
                          getWorkedMilliseconds(timeSheet, now.getTime()),
                        )}
                      </span>
                      <StatusBadge label={badge.label} tone={badge.tone} />
                    </div>

                    {canChangeTimers && (
                      <div className="flex gap-2">
                        {status === "notStarted" && (
                          <AppButton
                            size="sm"
                            leftIcon={<AppIcon icon={Play} inheritColor />}
                            disabled={!canChange}
                            onClick={() => actions.onStart(workingUser._id)}
                          >
                            Start
                          </AppButton>
                        )}
                        {status === "running" && (
                          <AppButton
                            size="sm"
                            variant="outline"
                            leftIcon={<AppIcon icon={Pause} inheritColor />}
                            disabled={!canChange}
                            onClick={() => actions.onPause(workingUser._id)}
                          >
                            Pause
                          </AppButton>
                        )}
                        {status === "paused" && (
                          <AppButton
                            size="sm"
                            leftIcon={<AppIcon icon={Play} inheritColor />}
                            disabled={!canChange}
                            onClick={() => actions.onResume(workingUser._id)}
                          >
                            Resume
                          </AppButton>
                        )}
                        {(status === "running" || status === "paused") && (
                          <AppButton
                            size="sm"
                            variant="destructive"
                            leftIcon={<AppIcon icon={Square} inheritColor />}
                            disabled={!canChange}
                            onClick={() => actions.onStop(workingUser._id)}
                          >
                            Stop
                          </AppButton>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
};

export default OperativeGangMembers;

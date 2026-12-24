// IMPORTS
import { Pause, Play, Square } from "lucide-react";

import AppButton from "@/components/common/AppButton";
import AppIcon from "@/components/common/AppIcon";
import AppLoader from "@/components/common/AppLoader";
import StatusBadge from "@/components/common/StatusBadge";
import { Card, CardContent } from "@/components/ui/card";
import { VISIT_TIMER_STATUS_BADGES } from "@/constants/operativeJob";
import type { VisitTimerPanelProps } from "@/types/operative";
import { formatVisitClock } from "@/utils/date";
import { formatUtcDate } from "@/utils/format";
import { getTimerStatus, getWorkedMilliseconds } from "@/utils/visitTimer";

// The live timer of the signed-in person on this visit, and the buttons that start, pause and stop everyone's timer
// CMP
const VisitTimerPanel = ({
  visit,
  isLoading,
  now,
  userId,
  workingUserIds,
  canChangeTimers,
  isTimerPending,
  actions,
}: VisitTimerPanelProps) => {
  // VARS
  // NOTE: a visit saved before the timers existed has no visitTimeSheet, so it counts as empty
  const timeSheets = visit?.visitTimeSheet ?? [];
  const ownTimeSheet = timeSheets.find(
    (sheet) => sheet.userDetails?._id === userId,
  );
  const ownStatus = getTimerStatus(ownTimeSheet);
  const statuses = workingUserIds.map((id) =>
    getTimerStatus(timeSheets.find((sheet) => sheet.userDetails?._id === id)),
  );
  const isPlanned = visit?.status === "planned";
  const canChange = canChangeTimers && isPlanned && !isTimerPending;
  const badge = VISIT_TIMER_STATUS_BADGES[ownStatus];

  // FUNCTIONS

  // JSX
  return (
    <Card className="rounded-sm">
      <CardContent className="flex flex-col items-center gap-4 text-center">
        {isLoading && <AppLoader />}

        {visit && (
          <>
            <p className="font-semibold wrap-break-word">{visit.title}</p>

            <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
              {visit.code} · Visit #{visit.visitNumber} ·{" "}
              {formatUtcDate(visit.visitDate)}
            </p>

            <p className="text-6xl font-bold tabular-nums text-primary-light">
              {formatVisitClock(
                getWorkedMilliseconds(ownTimeSheet, now.getTime()),
              )}
            </p>

            <StatusBadge label={badge.label} tone={badge.tone} />

            {canChangeTimers && (
              <div className="flex w-full flex-col gap-3">
                <AppButton
                  fullWidth
                  leftIcon={<AppIcon icon={Play} inheritColor />}
                  disabled={
                    !canChange ||
                    !statuses.some((status) => status === "notStarted")
                  }
                  onClick={actions.onStartAll}
                >
                  Start everyone
                </AppButton>
                <AppButton
                  fullWidth
                  variant="outline"
                  leftIcon={<AppIcon icon={Pause} inheritColor />}
                  disabled={
                    !canChange ||
                    !statuses.some((status) => status === "running")
                  }
                  onClick={actions.onPauseAll}
                >
                  Pause everyone
                </AppButton>
                <AppButton
                  fullWidth
                  variant="outline"
                  leftIcon={<AppIcon icon={Play} inheritColor />}
                  disabled={
                    !canChange ||
                    !statuses.some((status) => status === "paused")
                  }
                  onClick={actions.onResumeAll}
                >
                  Resume everyone
                </AppButton>
                <AppButton
                  fullWidth
                  variant="destructive"
                  leftIcon={<AppIcon icon={Square} inheritColor />}
                  disabled={
                    !canChange ||
                    !statuses.some(
                      (status) => status === "running" || status === "paused",
                    )
                  }
                  onClick={actions.onStopAll}
                >
                  Stop everyone
                </AppButton>
              </div>
            )}

            {!isPlanned && (
              <p className="text-muted-foreground">
                This visit is no longer planned, so the timers can&apos;t be
                changed.
              </p>
            )}

            <p className="text-muted-foreground">
              <b>Time on site.</b> The time is counted from the moments the
              server recorded, so it keeps running when this tab is closed. Only
              the gang leader can start, pause or stop the timers.
            </p>
          </>
        )}
      </CardContent>
    </Card>
  );
};

export default VisitTimerPanel;

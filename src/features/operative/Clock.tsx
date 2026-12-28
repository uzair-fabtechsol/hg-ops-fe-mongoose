// IMPORTS
import { useEffect, useState } from "react";

import { LogOut } from "lucide-react";

import ConfirmDialog from "@/components/common/ConfirmDialog";
import PageFlexCol from "@/components/common/PageFlexCol";
import { useGetMe } from "@/hooks/useAuthHook";
import {
  usePauseAllJobVisitTimers,
  usePauseJobVisitTimer,
  useResumeAllJobVisitTimers,
  useResumeJobVisitTimer,
  useStartAllJobVisitTimers,
  useStopJobVisitTimerLeftEarly,
  useGetJobVisitDetails,
} from "@/hooks/useJobVisitHook";
import type {
  PauseTimerTarget,
  PauseTimerValues,
  VisitTimerActions,
  OperativeClockProps,
} from "@/types/operative";
import { getApiErrorMessage } from "@/utils/apiError";
import { getWorkingUserIds } from "@/utils/visitTimer";

import OperativeGangMembers from "./OperativeGangMembers";
import PauseTimerDialog from "./PauseTimerDialog";
import VisitTimeSheetCard from "./VisitTimeSheetCard";
import VisitTimerPanel from "./VisitTimerPanel";

// The live timers of a visit: the signed-in person's own time on the left, the gang with each person's timer on the right
// CMP
const Clock = ({ visitId }: OperativeClockProps) => {
  // VARS
  const [now, setNow] = useState(() => new Date());
  const [pauseTarget, setPauseTarget] = useState<PauseTimerTarget | null>(null);
  // The person the leader marks as left early, waiting for the answer of the confirm dialog
  const [leftEarlyUserId, setLeftEarlyUserId] = useState<string | null>(null);
  const me = useGetMe().data?.data;
  const { data: visitResponse, isPending: isLoadingVisit } =
    useGetJobVisitDetails(visitId);
  const visit = visitResponse?.data.jobVisit;
  // NOTE: the gang comes from the snapshot saved on the visit, not from the live gang
  const gang = visit?.gangSnapshot;
  const pauseOne = usePauseJobVisitTimer();
  const resumeOne = useResumeJobVisitTimer();
  const startAll = useStartAllJobVisitTimers();
  const pauseAll = usePauseAllJobVisitTimers();
  const resumeAll = useResumeAllJobVisitTimers();
  const leftEarly = useStopJobVisitTimerLeftEarly();
  const isTimerPending = [
    pauseOne,
    resumeOne,
    startAll,
    pauseAll,
    resumeAll,
    leftEarly,
  ].some((mutation) => mutation.isPending);
  const actions: VisitTimerActions = {
    onPause: (userId) => setPauseTarget({ userId }),
    onResume: (userId) => resumeOne.mutate({ jobVisitId: visitId, userId }),
    onLeftEarly: (userId) => setLeftEarlyUserId(userId),
    onStartAll: () => startAll.mutate(visitId),
    onPauseAll: () => setPauseTarget({ userId: null }),
    onResumeAll: () => resumeAll.mutate(visitId),
  };

  // The timers tick every second
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);

    return () => clearInterval(timer);
  }, []);

  // FUNCTIONS
  const handlePause = ({ reason }: PauseTimerValues) => {
    if (!pauseTarget) return;

    const { userId } = pauseTarget;
    const onSuccess = () => setPauseTarget(null);

    if (userId) {
      pauseOne.mutate({ jobVisitId: visitId, userId, reason }, { onSuccess });
    } else {
      pauseAll.mutate({ jobVisitId: visitId, reason }, { onSuccess });
    }
  };

  // Also forgets the last error, so the next person's dialog starts clean
  const handleCloseLeftEarly = () => {
    setLeftEarlyUserId(null);
    leftEarly.reset();
  };

  const handleLeftEarly = () => {
    if (!leftEarlyUserId) return;

    leftEarly.mutate(
      { jobVisitId: visitId, userId: leftEarlyUserId },
      { onSuccess: handleCloseLeftEarly },
    );
  };

  // JSX
  return (
    <PageFlexCol>
      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-2">
        <VisitTimerPanel
          visit={visit}
          isLoading={isLoadingVisit}
          now={now}
          userId={me?.user._id}
          workingUserIds={getWorkingUserIds(gang)}
          canChangeTimers={me?.isGangLeader ?? false}
          isTimerPending={isTimerPending}
          actions={actions}
        />
        <OperativeGangMembers
          gang={gang}
          isLoading={isLoadingVisit}
          visit={visit}
          now={now}
          canChangeTimers={me?.isGangLeader ?? false}
          isTimerPending={isTimerPending}
          actions={actions}
        />
      </div>

      <VisitTimeSheetCard visit={visit} now={now} />

      <PauseTimerDialog
        target={pauseTarget}
        onClose={() => setPauseTarget(null)}
        onSubmit={handlePause}
        isPending={pauseOne.isPending || pauseAll.isPending}
      />

      <ConfirmDialog
        open={leftEarlyUserId !== null}
        title="Left early"
        description="Stop the timer of this person."
        message="Their timer stops now and cannot be started again. The other timers are not changed."
        errorMessage={getApiErrorMessage(leftEarly.error)}
        confirmLabel="Stop timer"
        variant="danger"
        icon={LogOut}
        onConfirm={handleLeftEarly}
        onClose={handleCloseLeftEarly}
        isPending={leftEarly.isPending}
      />
    </PageFlexCol>
  );
};

export default Clock;

// IMPORTS
import { useEffect, useState } from "react";

import PageFlexCol from "@/components/common/PageFlexCol";
import { useGetGangDetails } from "@/hooks/gangHooks";
import { useGetMe } from "@/hooks/useAuthHook";
import {
  usePauseAllJobVisitTimers,
  usePauseJobVisitTimer,
  useResumeJobVisitTimer,
  useStartAllJobVisitTimers,
  useStartJobVisitTimer,
  useStopAllJobVisitTimers,
  useStopJobVisitTimer,
  useGetJobVisitDetails,
} from "@/hooks/useJobVisitHook";
import type {
  PauseTimerTarget,
  PauseTimerValues,
  VisitTimerActions,
  OperativeClockProps,
} from "@/types/operative";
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
  const me = useGetMe().data?.data;
  const gangId = me?.gang?._id;
  const { data: gangResponse, isPending: isLoadingGang } = useGetGangDetails(
    gangId ?? "",
  );
  const { data: visitResponse, isPending: isLoadingVisit } =
    useGetJobVisitDetails(visitId);
  const gang = gangResponse?.data.gang;
  const visit = visitResponse?.data.jobVisit;
  const startOne = useStartJobVisitTimer();
  const pauseOne = usePauseJobVisitTimer();
  const resumeOne = useResumeJobVisitTimer();
  const stopOne = useStopJobVisitTimer();
  const startAll = useStartAllJobVisitTimers();
  const pauseAll = usePauseAllJobVisitTimers();
  const stopAll = useStopAllJobVisitTimers();
  const isTimerPending = [
    startOne,
    pauseOne,
    resumeOne,
    stopOne,
    startAll,
    pauseAll,
    stopAll,
  ].some((mutation) => mutation.isPending);
  const actions: VisitTimerActions = {
    onStart: (userId) => startOne.mutate({ jobVisitId: visitId, userId }),
    onPause: (userId) => setPauseTarget({ userId }),
    onResume: (userId) => resumeOne.mutate({ jobVisitId: visitId, userId }),
    onStop: (userId) => stopOne.mutate({ jobVisitId: visitId, userId }),
    onStartAll: () => startAll.mutate(visitId),
    onPauseAll: () => setPauseTarget({ userId: null }),
    onStopAll: () => stopAll.mutate(visitId),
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
          isLoading={Boolean(gangId) && isLoadingGang}
          visit={visit}
          now={now}
          canChangeTimers={me?.isGangLeader ?? false}
          isTimerPending={isTimerPending}
          actions={actions}
        />
      </div>

      <VisitTimeSheetCard visit={visit} gang={gang} now={now} />

      <PauseTimerDialog
        target={pauseTarget}
        onClose={() => setPauseTarget(null)}
        onSubmit={handlePause}
        isPending={pauseOne.isPending || pauseAll.isPending}
      />
    </PageFlexCol>
  );
};

export default Clock;

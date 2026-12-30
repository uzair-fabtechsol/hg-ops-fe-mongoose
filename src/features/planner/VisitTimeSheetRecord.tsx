// IMPORTS
import { Clock, Pause, Pencil, Timer, UserRound, Users } from "lucide-react";
import { useState } from "react";

import AppAlert from "@/components/common/AppAlert";
import AppButton from "@/components/common/AppButton";
import AppIcon from "@/components/common/AppIcon";
import AppPageLoader from "@/components/common/AppPageLoader";
import AppTable from "@/components/common/AppTable";
import CardGrid from "@/components/common/CardGrid";
import EmptyState from "@/components/common/EmptyState";
import PageFlexCol from "@/components/common/PageFlexCol";
import PageHeader from "@/components/common/PageHeader";
import SectionCard from "@/components/common/SectionCard";
import StatCard from "@/components/common/StatCard";
import StatusBadge from "@/components/common/StatusBadge";
import VisitTimeCorrections from "@/components/common/VisitTimeCorrections";
import { VISIT_TIMER_EVENT_COLUMNS } from "@/constants/jobVisit";
import { VISIT_TIMER_STATUS_BADGES } from "@/constants/operativeJob";
import { EMPTY_VALUE } from "@/constants/ui";
import {
  useGetJobVisitDetails,
  useGetJobVisitStatsOverview,
} from "@/hooks/useJobVisitHook";
import type { VisitTimeSheetRecordProps } from "@/types/planner";
import { formatDuration } from "@/utils/date";
import { formatUtcDate } from "@/utils/format";
import { getTimerStatus, getWorkedMilliseconds } from "@/utils/visitTimer";

import VisitTimeEditDialog from "./VisitTimeEditDialog";

// The time sheets of everyone who worked on one visit, where each person's times can be corrected
// CMP
const VisitTimeSheetRecord = ({ visitId }: VisitTimeSheetRecordProps) => {
  // VARS
  const { data, isPending } = useGetJobVisitDetails(visitId);
  const visit = data?.data.jobVisit;
  const { data: statsResponse } = useGetJobVisitStatsOverview(visitId);
  // A dash is shown until the numbers are in, and when they cannot be loaded
  const stats = statsResponse?.data;
  // A timer still running is counted up to when the page was opened
  const [now] = useState(() => Date.now());
  const [editingId, setEditingId] = useState<string | null>(null);

  const timeSheets = visit?.visitTimeSheet ?? [];
  const editing = timeSheets.find(
    ({ userDetails }) => userDetails?._id === editingId,
  );

  // FUNCTIONS

  // JSX
  if (isPending) return <AppPageLoader />;

  if (!visit) {
    return (
      <PageFlexCol backButton>
        <AppAlert
          variant="danger"
          title="The time sheets could not be loaded"
        />
      </PageFlexCol>
    );
  }

  return (
    <PageFlexCol backButton>
      <PageHeader
        pageHeading={`Time sheets · ${visit.title}`}
        pageDescription={`${visit.code} · Visit #${visit.visitNumber} · ${formatUtcDate(visit.visitDate)}${
          visit.jobDetails ? ` · ${visit.jobDetails.address}` : ""
        }`}
      />

      <CardGrid columns={4}>
        <StatCard
          label="Time worked"
          value={
            stats
              ? formatDuration(stats.totalMinutesWorked * 60_000)
              : EMPTY_VALUE
          }
          icon={Timer}
          description="everyone together, without pauses"
        />
        <StatCard
          label="Time paused"
          value={
            stats
              ? formatDuration(stats.totalMinutesPaused * 60_000)
              : EMPTY_VALUE
          }
          icon={Pause}
          description="everyone together"
        />
        <StatCard
          label="Operatives"
          value={stats?.operativesCount ?? EMPTY_VALUE}
          icon={Users}
          description="with a timer on this visit"
        />
        <StatCard
          label="On the timer"
          value={stats?.runningTimersCount ?? EMPTY_VALUE}
          icon={Clock}
          description="running or paused, not in the totals yet"
        />
      </CardGrid>

      {timeSheets.length === 0 ? (
        <EmptyState
          icon={Clock}
          title="No timer has been started"
          description="The time sheets appear here once the timer is started."
        />
      ) : (
        timeSheets.map((timeSheet, index) => {
          const { userDetails, startedAt, events, corrections } = timeSheet;
          const badge = VISIT_TIMER_STATUS_BADGES[getTimerStatus(timeSheet)];

          return (
            <SectionCard
              key={userDetails?._id ?? index}
              title={
                [userDetails?.fullName, userDetails?.employeeId]
                  .filter(Boolean)
                  .join(" · ") || "Unknown user"
              }
              icon={UserRound}
              action={
                <div className="flex items-center gap-3">
                  <StatusBadge label={badge.label} tone={badge.tone} />
                  <span className="text-lg font-bold tabular-nums">
                    {formatDuration(getWorkedMilliseconds(timeSheet, now))}
                  </span>
                  {userDetails && startedAt && (
                    <AppButton
                      size="sm"
                      variant="outline"
                      leftIcon={<AppIcon icon={Pencil} inheritColor />}
                      onClick={() => setEditingId(userDetails._id)}
                    >
                      Edit
                    </AppButton>
                  )}
                </div>
              }
            >
              <AppTable columns={VISIT_TIMER_EVENT_COLUMNS} data={events} />
              <VisitTimeCorrections corrections={corrections} />
            </SectionCard>
          );
        })
      )}

      {editingId && editing && (
        <VisitTimeEditDialog
          visitId={visitId}
          userId={editingId}
          timeSheet={editing}
          onClose={() => setEditingId(null)}
        />
      )}
    </PageFlexCol>
  );
};

export default VisitTimeSheetRecord;

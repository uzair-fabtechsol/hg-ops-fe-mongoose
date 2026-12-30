// IMPORTS
import {
  CircleCheck,
  Clock,
  Pause,
  Pencil,
  Timer,
  UserRound,
  Users,
} from "lucide-react";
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
import {
  getTimerStatus,
  getWorkedMilliseconds,
  hasApprovedTimeSheet,
  isVisitTimerActive,
} from "@/utils/visitTimer";

import VisitTimeApproveDialog from "./VisitTimeApproveDialog";
import VisitTimeEditDialog from "./VisitTimeEditDialog";

// The time sheets of everyone who worked on one visit, where each person's times can be corrected and approved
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
  const [approvingId, setApprovingId] = useState<string | null>(null);

  const timeSheets = visit?.visitTimeSheet ?? [];
  const editing = timeSheets.find(
    ({ userDetails }) => userDetails?._id === editingId,
  );
  const approving = timeSheets.find(
    ({ userDetails }) => userDetails?._id === approvingId,
  );
  const isLocked = hasApprovedTimeSheet(timeSheets);
  // NOTE: the server corrects no time while any timer of the visit is running or paused
  const isTimerOpen = isVisitTimerActive({ visitTimeSheet: timeSheets });
  // NOTE: the server approves only a completed visit whose report is saved
  const canApprove = visit?.status === "completed" && visit.isPdfGenerated;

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

      {!canApprove && !isLocked && timeSheets.length > 0 && (
        <AppAlert
          variant="info"
          title={
            isTimerOpen
              ? "The time sheets cannot be edited or approved yet"
              : "The time sheets cannot be approved yet"
          }
          description={
            isTimerOpen
              ? "A timer is still running or paused. Every timer stops when the visit is completed."
              : visit.status === "completed"
                ? "The gang leader must save the visit report first."
                : "The visit must be completed first."
          }
        />
      )}

      {timeSheets.length === 0 ? (
        <EmptyState
          icon={Clock}
          title="No timer has been started"
          description="The time sheets appear here once the timer is started."
        />
      ) : (
        timeSheets.map((timeSheet, index) => {
          const {
            userDetails,
            startedAt,
            events,
            corrections,
            timeSheetApproved,
            totalMinutesApproved,
            approvalReason,
          } = timeSheet;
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
                <div className="flex flex-wrap items-center justify-end gap-3">
                  <StatusBadge label={badge.label} tone={badge.tone} />
                  <span className="text-lg font-bold tabular-nums">
                    {formatDuration(getWorkedMilliseconds(timeSheet, now))}
                  </span>
                  {timeSheetApproved && (
                    <StatusBadge
                      label={`Approved ${formatDuration((totalMinutesApproved ?? 0) * 60_000)}`}
                      tone="success"
                    />
                  )}
                  {!isLocked && userDetails && startedAt && (
                    <AppButton
                      size="sm"
                      variant="outline"
                      disabled={isTimerOpen}
                      leftIcon={<AppIcon icon={Pencil} inheritColor />}
                      onClick={() => setEditingId(userDetails._id)}
                    >
                      Edit
                    </AppButton>
                  )}
                  {canApprove &&
                    !timeSheetApproved &&
                    userDetails &&
                    startedAt && (
                      <AppButton
                        size="sm"
                        leftIcon={<AppIcon icon={CircleCheck} inheritColor />}
                        onClick={() => setApprovingId(userDetails._id)}
                      >
                        Approve
                      </AppButton>
                    )}
                </div>
              }
            >
              {approvalReason && (
                <p className="mb-3 wrap-break-word text-muted-foreground">
                  Less than the time worked was approved: {approvalReason}
                </p>
              )}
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
      {approvingId && approving && (
        <VisitTimeApproveDialog
          visitId={visitId}
          userId={approvingId}
          userName={approving.userDetails?.fullName ?? "Unknown user"}
          workedMinutes={Math.round(
            getWorkedMilliseconds(approving, now) / 60_000,
          )}
          onClose={() => setApprovingId(null)}
        />
      )}
    </PageFlexCol>
  );
};

export default VisitTimeSheetRecord;

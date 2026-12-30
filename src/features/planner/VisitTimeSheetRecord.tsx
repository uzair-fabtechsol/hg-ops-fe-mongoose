// IMPORTS
import { Clock, History, Timer, UserRound, Users } from "lucide-react";
import { useState } from "react";

import AppAlert from "@/components/common/AppAlert";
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
import { useGetJobVisitDetails } from "@/hooks/useJobVisitHook";
import type { VisitTimeSheetRecordProps } from "@/types/planner";
import { formatDuration } from "@/utils/date";
import { formatUtcDate } from "@/utils/format";
import { getTimerStatus, getWorkedMilliseconds } from "@/utils/visitTimer";

// The time sheets of everyone who worked on one visit
// CMP
const VisitTimeSheetRecord = ({ visitId }: VisitTimeSheetRecordProps) => {
  // VARS
  const { data, isPending } = useGetJobVisitDetails(visitId);
  const visit = data?.data.jobVisit;
  // A timer still running is counted up to when the page was opened
  const [now] = useState(() => Date.now());

  const timeSheets = visit?.visitTimeSheet ?? [];
  const runningCount = timeSheets.filter(
    (timeSheet) => getTimerStatus(timeSheet) === "running",
  ).length;
  const totalMilliseconds = timeSheets.reduce(
    (total, timeSheet) => total + getWorkedMilliseconds(timeSheet, now),
    0,
  );
  const correctionCount = timeSheets.reduce(
    // NOTE: a visit saved before corrections existed may have no list
    (total, { corrections }) => total + (corrections?.length ?? 0),
    0,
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

      {timeSheets.length === 0 ? (
        <EmptyState
          icon={Clock}
          title="No timer has been started"
          description="The time sheets appear here once the timer is started."
        />
      ) : (
        <>
          <CardGrid columns={3}>
            <StatCard
              label="People"
              value={timeSheets.length}
              icon={Users}
              description={
                runningCount > 0
                  ? `${runningCount} still on the timer`
                  : "no timer is running"
              }
            />
            <StatCard
              label="Time worked"
              value={formatDuration(totalMilliseconds)}
              icon={Timer}
              description="everyone together, without pauses"
            />
            <StatCard
              label="Corrections"
              value={correctionCount}
              icon={History}
              description="times changed by a planner"
            />
          </CardGrid>

          {timeSheets.map((timeSheet, index) => {
            const { userDetails, events, corrections } = timeSheet;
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
                  </div>
                }
              >
                <AppTable columns={VISIT_TIMER_EVENT_COLUMNS} data={events} />
                <VisitTimeCorrections corrections={corrections} />
              </SectionCard>
            );
          })}
        </>
      )}
    </PageFlexCol>
  );
};

export default VisitTimeSheetRecord;

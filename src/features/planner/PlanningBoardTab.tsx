// IMPORTS
import { useState } from "react";

import CardGrid from "@/components/common/CardGrid";
import PageFlexCol from "@/components/common/PageFlexCol";
import type { PlanningGroupBy, PlanningRange } from "@/types/planner";
import { getToday } from "@/utils/date";

import ClientUpdatesSection from "./ClientUpdatesSection";
import GangMonitorSection from "./GangMonitorSection";
import OperativeSubmissionsSection from "./OperativeSubmissionsSection";
import PlanningCalendarBarSection from "./PlanningCalendarBarSection";
import PlanningHeaderSection from "./PlanningHeaderSection";
import PlanningSummarySection from "./PlanningSummarySection";
import PlanningWarningSection from "./PlanningWarningSection";
import ReadyToScheduleSection from "./ReadyToScheduleSection";
import ReviewQueuesSection from "./ReviewQueuesSection";
import ScheduleBoardSection from "./ScheduleBoardSection";

// CMP CMP CMP
const PlanningBoardTab = () => {
  // VARS
  const [range, setRange] = useState<PlanningRange>("week");
  const [groupBy, setGroupBy] = useState<PlanningGroupBy>("gang");
  const [date, setDate] = useState(getToday);

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <PageFlexCol>
      <PlanningHeaderSection
        range={range}
        onRangeChange={setRange}
        groupBy={groupBy}
        onGroupByChange={setGroupBy}
      />
      <PlanningCalendarBarSection
        range={range}
        date={date}
        onDateChange={setDate}
      />
      <PlanningSummarySection />
      <PlanningWarningSection />
      {/* DIVIDER Tray and board side by side ------------------------- */}
      {/* min-w-0 lets the wide board scroll inside its column instead of stretching the page */}
      <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-[20rem_minmax(0,1fr)]">
        <ReadyToScheduleSection />
        <div className="min-w-0">
          <ScheduleBoardSection date={date} range={range} groupBy={groupBy} />
        </div>
      </div>

      <ReviewQueuesSection />

      <CardGrid columns={3}>
        <GangMonitorSection />
        <OperativeSubmissionsSection />
        <ClientUpdatesSection />
      </CardGrid>
    </PageFlexCol>
  );
};

export default PlanningBoardTab;

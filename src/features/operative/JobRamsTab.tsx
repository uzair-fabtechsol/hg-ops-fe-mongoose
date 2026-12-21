// IMPORTS
import { useState } from "react";

import PageFlexCol from "@/components/common/PageFlexCol";
import SegmentedToggle from "@/components/common/SegmentedToggle";
import StatusBadge from "@/components/common/StatusBadge";
import { JOB_RAMS_TABS } from "@/constants/operativeJob";
import { useGetJobVisitDetails } from "@/hooks/useJobVisitHook";
import type { JobRamsTabProps } from "@/types/operative";

import JobMethodStatementsTab from "./JobMethodStatementsTab";
import JobRiskAssessmentsTab from "./JobRiskAssessmentsTab";

// CMP
const JobRamsTab = ({ visitId }: JobRamsTabProps) => {
  // VARS
  const [view, setView] = useState("riskAssessments");
  const { data } = useGetJobVisitDetails(visitId);
  const ramsCompleted = data?.data.jobVisit.ramsCompleted;

  // FUNCTIONS

  // JSX
  return (
    <PageFlexCol>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="overflow-x-auto overflow-y-hidden">
          <SegmentedToggle
            options={JOB_RAMS_TABS}
            value={view}
            onChange={setView}
            ariaLabel="RAMS section"
          />
        </div>
        {ramsCompleted !== undefined && (
          <StatusBadge
            label={ramsCompleted ? "RAMS completed" : "RAMS pending"}
            tone={ramsCompleted ? "success" : "warning"}
          />
        )}
      </div>

      {view === "riskAssessments" && (
        <JobRiskAssessmentsTab visitId={visitId} />
      )}
      {view === "methodStatements" && (
        <JobMethodStatementsTab visitId={visitId} />
      )}
    </PageFlexCol>
  );
};

export default JobRamsTab;

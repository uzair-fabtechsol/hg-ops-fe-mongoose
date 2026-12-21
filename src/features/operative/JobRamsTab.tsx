// IMPORTS
import { useState } from "react";

import PageFlexCol from "@/components/common/PageFlexCol";
import SegmentedToggle from "@/components/common/SegmentedToggle";
import { JOB_RAMS_TABS } from "@/constants/operativeJob";

import JobMethodStatementsTab from "./JobMethodStatementsTab";
import JobRiskAssessmentsTab from "./JobRiskAssessmentsTab";

// CMP
const JobRamsTab = () => {
  // VARS
  const [view, setView] = useState("riskAssessments");

  // FUNCTIONS

  // JSX
  return (
    <PageFlexCol>
      <div className="overflow-x-auto overflow-y-hidden">
        <SegmentedToggle
          options={JOB_RAMS_TABS}
          value={view}
          onChange={setView}
          ariaLabel="RAMS section"
        />
      </div>

      {view === "riskAssessments" && <JobRiskAssessmentsTab />}
      {view === "methodStatements" && <JobMethodStatementsTab />}
    </PageFlexCol>
  );
};

export default JobRamsTab;

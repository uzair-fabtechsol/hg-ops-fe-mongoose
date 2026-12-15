// IMPORTS
import PageTabs from "@/components/common/PageTabs";

import JobsExceptionsTab from "./JobsExceptionsTab";
import JobsPreSurveysTab from "./JobsPreSurveysTab";
import JobsWaitingForGangTab from "./JobsWaitingForGangTab";

// CMP CMP CMP
const Jobs = () => {
  // VARS

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <PageTabs
      tabs={[
        {
          value: "jobs-waiting-for-a-gang",
          label: "Jobs waiting for a gang",
          content: <JobsWaitingForGangTab />,
        },
        {
          value: "pre-surveys",
          label: "Pre-surveys",
          content: <JobsPreSurveysTab />,
        },
        {
          value: "exceptions",
          label: "Exceptions",
          content: <JobsExceptionsTab />,
        },
      ]}
    />
  );
};

export default Jobs;

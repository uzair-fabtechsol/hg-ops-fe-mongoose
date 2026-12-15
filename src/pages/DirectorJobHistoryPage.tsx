import { Lock } from "lucide-react";

import JobHistory from "@/components/shared/JobHistory";
import { Button } from "@/components/ui/button";
import { JOB_HISTORY } from "@/dummy-data/director/jobHistory";

// CMP CMP CMP
const DirectorJobHistoryPage = () => {
  // VARS

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <JobHistory
      job={JOB_HISTORY}
      headerAction={
        <Button to="/director/financial" variant="outline">
          <Lock /> Job cost
        </Button>
      }
      recordNote="Cost fields are in the restricted area."
    />
  );
};

export default DirectorJobHistoryPage;

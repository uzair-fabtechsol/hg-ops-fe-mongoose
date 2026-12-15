// IMPORTS
import { Layers } from "lucide-react";

import EmptyState from "@/components/common/EmptyState";
import PageFlexCol from "@/components/common/PageFlexCol";
import PageHeader from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";

// Explains that taking a scaffold down is a job like putting one up, with its own start, check and sign-off
// CMP CMP CMP
const Dismantle = () => {
  // VARS

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <PageFlexCol backButton>
      <PageHeader
        pageHeading="Dismantle"
        pageDescription="Use Start Job and Finish Job"
      />

      <EmptyState
        icon={Layers}
        title="Dismantles now run as jobs"
        description="Start the job, complete the safety check, record the strike, then finish and sign off."
        action={<Button to="/scaf-op/jobs">My scaffolds</Button>}
      />
    </PageFlexCol>
  );
};

export default Dismantle;

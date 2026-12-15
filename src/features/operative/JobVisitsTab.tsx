// IMPORTS
import { Calendar } from "lucide-react";

import PageFlexCol from "@/components/common/PageFlexCol";
import SectionCard from "@/components/common/SectionCard";
import Timeline from "@/components/common/Timeline";
import { OPERATIVE_VISIT_HISTORY } from "@/dummy-data/operative/visitHistory";

// TYPES
type JobVisitsTabProps = {
  jobRef: string;
};

// Earlier visits to the address of the job, read only
// CMP CMP CMP
const JobVisitsTab = ({ jobRef }: JobVisitsTabProps) => {
  // VARS
  const visits = OPERATIVE_VISIT_HISTORY[jobRef] ?? [];

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <PageFlexCol>
      <SectionCard
        title="Visit history"
        icon={Calendar}
        action={
          <span className="text-muted-foreground">
            earlier visits to this address (read only)
          </span>
        }
      >
        <div className="flex flex-col gap-4">
          {visits.length > 0 ? (
            <Timeline items={visits} />
          ) : (
            <p className="text-muted-foreground">
              No earlier visits to this address.
            </p>
          )}
          <p className="text-muted-foreground">
            Visit start and end are recorded by the Operative Leader.
          </p>
        </div>
      </SectionCard>
    </PageFlexCol>
  );
};

export default JobVisitsTab;

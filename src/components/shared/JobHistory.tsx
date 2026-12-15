// IMPORTS
import type { ReactNode } from "react";

import PageFlexCol from "@/components/common/PageFlexCol";
import PageHeader from "@/components/common/PageHeader";
import StatusBadge from "@/components/common/StatusBadge";
import type { JobHistoryData } from "@/types/shared";

import JobHistoryRecord from "./JobHistoryRecord";
import JobHistoryTimeline from "./JobHistoryTimeline";

// TYPES
type JobHistoryProps = {
  job: JobHistoryData;
  // Optional button on the right of the heading, for example a link to the job cost
  headerAction?: ReactNode;
  // Optional note under the record, for example which fields are hidden for this role
  recordNote?: string;
};

// Full append-only history of one job: who did what and when
// CMP CMP CMP
const JobHistory = ({ job, headerAction, recordNote }: JobHistoryProps) => {
  // VARS
  const { id, address, client, gang, status, timeline, record } = job;

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <PageFlexCol backButton>
      <PageHeader
        pageHeading={`${id} · ${address}`}
        pageDescription={
          <>
            {client} · gang {gang} · <StatusBadge {...status} />
          </>
        }
        pageHeaderRightSection={headerAction}
      />

      <div className="grid items-start gap-4 lg:grid-cols-[2fr_1fr]">
        <JobHistoryTimeline items={timeline} />
        <JobHistoryRecord items={record} note={recordNote} />
      </div>
    </PageFlexCol>
  );
};

export default JobHistory;

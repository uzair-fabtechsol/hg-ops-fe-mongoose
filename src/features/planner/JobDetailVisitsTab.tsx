// IMPORTS
import { Calendar } from "lucide-react";

import AppTable from "@/components/common/AppTable";
import EmptyState from "@/components/common/EmptyState";
import SectionCard from "@/components/common/SectionCard";
import StatusBadge from "@/components/common/StatusBadge";
import { Button } from "@/components/ui/button";
import type { JobDetailData, JobVisitRow } from "@/types/planner";
import type { AppTableColumn } from "@/types/ui";

// TYPES
type JobDetailVisitsTabProps = {
  job: JobDetailData;
};

// CMP CMP CMP
const JobDetailVisitsTab = ({ job }: JobDetailVisitsTabProps) => {
  // VARS
  const columns: AppTableColumn<JobVisitRow>[] = [
    {
      key: "number",
      label: "Visit",
      render: ({ number }) => `Visit ${number}`,
    },
    { key: "date", label: "Date" },
    { key: "gang", label: "Gang" },
    { key: "time", label: "Time on site" },
    {
      key: "outcome",
      label: "Outcome",
      render: ({ outcome }) => <StatusBadge {...outcome} />,
    },
    {
      key: "status",
      label: "Status",
      render: ({ status }) => <StatusBadge {...status} />,
    },
    {
      key: "open",
      label: "",
      render: ({ number }) => (
        <Button
          to={`/planner/jobs/${job.ref}/visits/${number}`}
          variant="outline"
        >
          Open
        </Button>
      ),
    },
  ];

  // FUNCTIONS

  // JSX JSX JSX
  if (job.visits.length === 0) {
    return (
      <EmptyState
        icon={Calendar}
        title="No visits yet"
        description="Allocate the job on the planning board. Visits appear here as the gang works."
      />
    );
  }

  return (
    <SectionCard title="Visits" icon={Calendar}>
      <AppTable columns={columns} data={job.visits} />
    </SectionCard>
  );
};

export default JobDetailVisitsTab;

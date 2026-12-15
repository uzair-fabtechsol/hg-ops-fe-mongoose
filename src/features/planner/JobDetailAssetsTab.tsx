// IMPORTS
import { House } from "lucide-react";

import AppTable from "@/components/common/AppTable";
import EmptyState from "@/components/common/EmptyState";
import SectionCard from "@/components/common/SectionCard";
import type { JobAsset, JobDetailData } from "@/types/planner";
import type { AppTableColumn } from "@/types/ui";

// TYPES
type JobDetailAssetsTabProps = {
  job: JobDetailData;
};

// CONSTANTS
const COLUMNS: AppTableColumn<JobAsset>[] = [
  { key: "asset", label: "Asset" },
  { key: "size", label: "Size" },
  { key: "condition", label: "Condition found" },
  { key: "workDone", label: "Work done" },
  { key: "sor", label: "SOR" },
  { key: "photos", label: "Photos", align: "right" },
];

// CMP CMP CMP
const JobDetailAssetsTab = ({ job }: JobDetailAssetsTabProps) => {
  // VARS

  // FUNCTIONS

  // JSX JSX JSX
  if (job.assets.length === 0) {
    return (
      <EmptyState
        icon={House}
        title="No assets recorded yet"
        description="Assets are recorded as the gang works."
      />
    );
  }

  return (
    <SectionCard title="Assets worked on" icon={House}>
      <div className="flex flex-col gap-3">
        <AppTable columns={COLUMNS} data={job.assets} />
        <p className="text-muted-foreground">
          Parts of the property recorded against this job, with the condition
          found and the work done. Useful for callbacks and warranty questions.
        </p>
      </div>
    </SectionCard>
  );
};

export default JobDetailAssetsTab;

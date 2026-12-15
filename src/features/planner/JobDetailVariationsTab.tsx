// IMPORTS
import { Check, FileText } from "lucide-react";

import EmptyState from "@/components/common/EmptyState";
import ItemsList from "@/components/common/ItemsList";
import SectionCard from "@/components/common/SectionCard";
import { Button } from "@/components/ui/button";
import type { JobDetailData } from "@/types/planner";

// TYPES
type JobDetailVariationsTabProps = {
  job: JobDetailData;
};

// CMP CMP CMP
const JobDetailVariationsTab = ({ job }: JobDetailVariationsTabProps) => {
  // VARS

  // FUNCTIONS

  // JSX JSX JSX
  if (job.variations.length === 0) {
    return (
      <EmptyState
        icon={FileText}
        title="No variations"
        description="Extra work needs a variation, approved by the client first."
      />
    );
  }

  return (
    <SectionCard
      title="Variations"
      icon={FileText}
      action={
        <Button to="/planner/variations" variant="outline">
          Open variation list
        </Button>
      }
    >
      <div className="flex flex-col gap-3">
        <ItemsList
          items={job.variations.map(
            ({ ref, title, value, source, status }) => ({
              title: `${ref} · ${title}`,
              description: `${value} · ${source}`,
              icon: Check,
              tone: "info",
              badge: status,
            }),
          )}
        />
        <p className="text-muted-foreground">
          Work on a variation cannot start until approval is recorded with a
          verified source.
        </p>
      </div>
    </SectionCard>
  );
};

export default JobDetailVariationsTab;

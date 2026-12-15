// IMPORTS
import { Flag, Layers, Plus } from "lucide-react";

import EmptyState from "@/components/common/EmptyState";
import ItemsList from "@/components/common/ItemsList";
import SectionCard from "@/components/common/SectionCard";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import type { JobDetailData } from "@/types/planner";

// TYPES
type JobDetailScaffoldTabProps = {
  job: JobDetailData;
};

// CMP CMP CMP
const JobDetailScaffoldTab = ({ job }: JobDetailScaffoldTabProps) => {
  // VARS
  const newRequestPath = `/planner/scaffold-requests?new=1&job=${job.ref}`;

  // FUNCTIONS
  // TODO: send the scaffold to the Controller's strike review once there is a backend
  const handleMoveToStrikeReview = (scaffoldRef: string) => {
    toast.add({
      type: "success",
      title: `${scaffoldRef} placed in strike review. The Controller decides when to strike.`,
    });
  };

  // JSX JSX JSX
  if (job.scaffold.length === 0) {
    return (
      <EmptyState
        icon={Layers}
        title="No scaffold on this job"
        description="If the roof needs scaffold, raise a request. It reaches the Controller once the client approves."
        action={
          <Button to={newRequestPath} variant="outline" leftIcon={<Plus />}>
            New scaffold request
          </Button>
        }
      />
    );
  }

  return (
    <SectionCard
      title="Scaffold"
      icon={Layers}
      action={
        <Button to="/planner/scaffold-requests" variant="outline">
          All scaffold requests
        </Button>
      }
    >
      <div className="flex flex-col gap-4">
        <ItemsList
          items={job.scaffold.map(({ ref, site, detail, status }) => ({
            title: `${ref} · ${site}`,
            description: detail,
            icon: Layers,
            tone: "warning",
            badge: status,
          }))}
        />
        <p className="text-muted-foreground">
          Roofing finished? Moving to Strike Review asks the Controller to
          authorise the strike. Planners cannot authorise a strike.
        </p>
        <div className="flex flex-wrap gap-3">
          <Button
            leftIcon={<Flag />}
            onClick={() => handleMoveToStrikeReview(job.scaffold[0].ref)}
          >
            Move to Strike Review
          </Button>
          <Button to={newRequestPath} variant="outline" leftIcon={<Plus />}>
            New scaffold request
          </Button>
        </div>
      </div>
    </SectionCard>
  );
};

export default JobDetailScaffoldTab;

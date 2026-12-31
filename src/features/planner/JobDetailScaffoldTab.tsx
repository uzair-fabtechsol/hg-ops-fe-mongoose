// IMPORTS
import { Flag, Layers } from "lucide-react";

import AppButton from "@/components/common/AppButton";
import AppIcon from "@/components/common/AppIcon";
import EmptyState from "@/components/common/EmptyState";
import ItemsList from "@/components/common/ItemsList";
import SectionCard from "@/components/common/SectionCard";
import { toast } from "@/components/ui/toast";
import type { JobDetailScaffoldTabProps } from "@/types/planner";

// CMP
const JobDetailScaffoldTab = ({ job }: JobDetailScaffoldTabProps) => {
  // VARS

  // FUNCTIONS
  // TODO: send the scaffold to the Controller's strike review once there is a backend
  const handleMoveToStrikeReview = (scaffoldRef: string) => {
    toast.add({
      type: "success",
      title: `${scaffoldRef} placed in strike review. The Controller decides when to strike.`,
    });
  };

  // JSX
  if (job.scaffold.length === 0) {
    return (
      <EmptyState
        icon={Layers}
        title="No scaffold on this job"
        description="If the roof needs scaffold, the gang leader requests it from the job visit."
      />
    );
  }

  return (
    <SectionCard
      title="Scaffold"
      icon={Layers}
      action={
        <AppButton to="/planner/scaffold-requests" variant="outline">
          All scaffold requests
        </AppButton>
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
          <AppButton
            leftIcon={<AppIcon icon={Flag} inheritColor />}
            onClick={() => handleMoveToStrikeReview(job.scaffold[0].ref)}
          >
            Move to Strike Review
          </AppButton>
        </div>
      </div>
    </SectionCard>
  );
};

export default JobDetailScaffoldTab;

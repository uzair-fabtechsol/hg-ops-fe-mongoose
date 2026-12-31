// IMPORTS
import { CloudOff, FilePlus2 } from "lucide-react";
import { useState } from "react";

import AppButton from "@/components/common/AppButton";
import AppIcon from "@/components/common/AppIcon";
import AppLoader from "@/components/common/AppLoader";
import EmptyState from "@/components/common/EmptyState";
import VisitVariationCard from "@/components/common/VisitVariationCard";
import { useGetMe } from "@/hooks/useAuthHook";
import { useGetJobVisitDetails } from "@/hooks/useJobVisitHook";
import type { JobVariationsTabProps } from "@/types/operative";
import { isVisitOpen } from "@/utils/visitTimer";

import VariationDialog from "./VariationDialog";

// The extra work found on site during this visit. Everyone on the gang reads it, only the leader submits it.
// CMP
const JobVariationsTab = ({ visitId }: JobVariationsTabProps) => {
  // VARS
  const [isSubmitting, setIsSubmitting] = useState(false);
  const me = useGetMe().data?.data;
  const { data, isPending, isError, refetch } = useGetJobVisitDetails(visitId);
  const visit = data?.data.jobVisit;
  const variations = visit?.variations ?? [];
  // NOTE: the server takes any number of variations from the leader, while the visit is planned or ongoing. It needs no timer or arrival
  const canShowSubmit = Boolean(me?.isGangLeader) && isVisitOpen(visit);

  // FUNCTIONS

  // JSX
  if (isPending) return <AppLoader />;

  if (isError)
    return (
      <EmptyState
        icon={CloudOff}
        title="The variations could not be loaded"
        description="Check your connection and try again."
        action={<AppButton onClick={() => refetch()}>Retry</AppButton>}
      />
    );

  return (
    <>
      {canShowSubmit && (
        <div className="flex justify-start">
          <AppButton
            leftIcon={<AppIcon icon={FilePlus2} inheritColor />}
            onClick={() => setIsSubmitting(true)}
          >
            Submit variation
          </AppButton>
        </div>
      )}

      {variations.length === 0 ? (
        <EmptyState
          icon={FilePlus2}
          title="No variations yet"
          description="No extra work has been submitted on this visit."
        />
      ) : (
        variations.map((variation) => (
          <VisitVariationCard key={variation._id} variation={variation} />
        ))
      )}

      {isSubmitting && (
        <VariationDialog
          visitId={visitId}
          onClose={() => setIsSubmitting(false)}
        />
      )}
    </>
  );
};

export default JobVariationsTab;

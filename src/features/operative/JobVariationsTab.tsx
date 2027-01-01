// IMPORTS
import { CloudOff, FilePlus2, Trash2 } from "lucide-react";
import { useState } from "react";

import AppButton from "@/components/common/AppButton";
import AppIcon from "@/components/common/AppIcon";
import AppLoader from "@/components/common/AppLoader";
import ConfirmDialog from "@/components/common/ConfirmDialog";
import EmptyState from "@/components/common/EmptyState";
import VisitVariationCard from "@/components/common/VisitVariationCard";
import { useGetMe } from "@/hooks/useAuthHook";
import {
  useDeleteJobVisitVariation,
  useGetJobVisitDetails,
} from "@/hooks/useJobVisitHook";
import type { JobVisitVariation } from "@/response-types/jobVisitResponseType";
import type { JobVariationsTabProps } from "@/types/operative";
import { isVisitOpen } from "@/utils/visitTimer";

import VariationDialog from "./VariationDialog";

// The extra work found on site during this visit. Everyone on the gang reads it, only the leader submits, changes or deletes it.
// CMP
const JobVariationsTab = ({ visitId }: JobVariationsTabProps) => {
  // VARS
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editing, setEditing] = useState<JobVisitVariation | null>(null);
  const [deleting, setDeleting] = useState<JobVisitVariation | null>(null);
  const { mutate: deleteVariation, isPending: isDeleting } =
    useDeleteJobVisitVariation();
  const me = useGetMe().data?.data;
  const { data, isPending, isError, refetch } = useGetJobVisitDetails(visitId);
  const visit = data?.data.jobVisit;
  const variations = visit?.variations ?? [];
  // NOTE: the server takes variation changes from the leader, while the visit is planned or ongoing. It needs no timer or arrival
  const canManage = Boolean(me?.isGangLeader) && isVisitOpen(visit);

  // FUNCTIONS
  const handleCloseDialog = () => {
    setIsAddOpen(false);
    setEditing(null);
  };

  const handleDelete = () => {
    if (!deleting) return;

    deleteVariation(
      { jobVisitId: visitId, variationId: deleting._id },
      { onSuccess: () => setDeleting(null) },
    );
  };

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
      {canManage && (
        <div className="flex justify-start">
          <AppButton
            leftIcon={<AppIcon icon={FilePlus2} inheritColor />}
            onClick={() => setIsAddOpen(true)}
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
        variations.map((variation) => {
          // NOTE: only a draft can be changed or deleted
          const canChange = canManage && variation.status === "draft";

          return (
            <VisitVariationCard
              key={variation._id}
              variation={variation}
              // NOTE: the server changes no variation that has a PDF, but can still delete it
              onEdit={canChange && !variation.pdf ? setEditing : undefined}
              onDelete={canChange ? setDeleting : undefined}
            />
          );
        })
      )}

      {(isAddOpen || editing) && (
        <VariationDialog
          visitId={visitId}
          variation={editing ?? undefined}
          onClose={handleCloseDialog}
        />
      )}

      <ConfirmDialog
        open={deleting !== null}
        title="Delete variation"
        description="This variation is removed from this visit."
        message="The visit history keeps what was deleted."
        confirmLabel="Delete"
        variant="danger"
        icon={Trash2}
        onConfirm={handleDelete}
        onClose={() => setDeleting(null)}
        isPending={isDeleting}
      />
    </>
  );
};

export default JobVariationsTab;

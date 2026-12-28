// IMPORTS
import { ClipboardList, Pencil, Plus, Trash2 } from "lucide-react";
import { useState } from "react";

import AppButton from "@/components/common/AppButton";
import AppIcon from "@/components/common/AppIcon";
import ConfirmDialog from "@/components/common/ConfirmDialog";
import SectionCard from "@/components/common/SectionCard";
import { useGetMe } from "@/hooks/useAuthHook";
import {
  useCreateJobVisitSummary,
  useDeleteJobVisitSummary,
  useGetJobVisitDetails,
  useUpdateJobVisitSummary,
} from "@/hooks/useJobVisitHook";
import type {
  VisitSummaryCardProps,
  VisitSummaryValues,
} from "@/types/operative";
import { canShowAddVisitRams, getVisitWorkStep } from "@/utils/visitTimer";

import VisitSummaryDialog from "./VisitSummaryDialog";

// The summary of the visit. Only the gang leader sees it and writes it, the server refuses everyone else.
// CMP
const VisitSummaryCard = ({ visitId }: VisitSummaryCardProps) => {
  // VARS
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const me = useGetMe().data?.data;
  const visit = useGetJobVisitDetails(visitId).data?.data.jobVisit;
  const { mutate: createSummary, isPending: isCreating } =
    useCreateJobVisitSummary();
  const { mutate: updateSummary, isPending: isUpdating } =
    useUpdateJobVisitSummary();
  const { mutate: deleteSummary, isPending: isDeleting } =
    useDeleteJobVisitSummary();
  const summary = visit?.summary ?? null;
  // NOTE: what still has to be done before the server accepts this work
  const missingStep = getVisitWorkStep(visit, "work");
  const isLeader = canShowAddVisitRams(visit, me?.isGangLeader ?? false);
  // NOTE: the server changes the summary only while the timer is started and not stopped
  const canManage = isLeader && missingStep === null;

  // FUNCTIONS
  const handleSubmit = ({ summary: text }: VisitSummaryValues) => {
    const options = { onSuccess: () => setIsFormOpen(false) };

    if (summary === null) {
      createSummary({ jobVisitId: visitId, summary: text }, options);
    } else {
      updateSummary({ jobVisitId: visitId, summary: text }, options);
    }
  };

  const handleDelete = () =>
    deleteSummary(visitId, { onSuccess: () => setIsDeleteOpen(false) });

  // JSX
  // NOTE: the visit itself can be read by the whole gang, but its summary is for the leader only
  if (!me?.isGangLeader || !visit) return null;

  return (
    <>
      <SectionCard
        title="Visit summary"
        icon={ClipboardList}
        action={
          canManage && (
            <div className="flex gap-2">
              <AppButton
                size="sm"
                variant="outline"
                leftIcon={
                  <AppIcon
                    icon={summary === null ? Plus : Pencil}
                    inheritColor
                  />
                }
                onClick={() => setIsFormOpen(true)}
              >
                {summary === null ? "Add summary" : "Edit"}
              </AppButton>
              {summary !== null && (
                <AppButton
                  size="sm"
                  variant="outline"
                  leftIcon={<AppIcon icon={Trash2} inheritColor />}
                  onClick={() => setIsDeleteOpen(true)}
                >
                  Delete
                </AppButton>
              )}
            </div>
          )
        }
      >
        {isLeader && missingStep && (
          <p className="text-muted-foreground">{missingStep} first.</p>
        )}
        {summary === null ? (
          <p className="text-muted-foreground">
            No summary yet. It is needed before the visit can be completed.
          </p>
        ) : (
          <p className="whitespace-pre-wrap">{summary}</p>
        )}
      </SectionCard>

      <VisitSummaryDialog
        open={isFormOpen}
        summary={summary}
        onClose={() => setIsFormOpen(false)}
        onSubmit={handleSubmit}
        isPending={isCreating || isUpdating}
      />

      <ConfirmDialog
        open={isDeleteOpen}
        title="Delete visit summary"
        description="The summary is removed from this visit."
        message="The visit cannot be completed until a new summary is added."
        confirmLabel="Delete"
        variant="danger"
        icon={Trash2}
        onConfirm={handleDelete}
        onClose={() => setIsDeleteOpen(false)}
        isPending={isDeleting}
      />
    </>
  );
};

export default VisitSummaryCard;

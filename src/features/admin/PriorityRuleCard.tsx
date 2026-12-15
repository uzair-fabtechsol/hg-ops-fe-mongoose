// IMPORTS
import { Flag, PencilLine, Trash2 } from "lucide-react";
import { useState } from "react";

import AppButton from "@/components/common/AppButton";
import AppIcon from "@/components/common/AppIcon";
import ConfirmDialog from "@/components/common/ConfirmDialog";
import SectionCard from "@/components/common/SectionCard";
import StatusBadge from "@/components/common/StatusBadge";
import { useDeletePriorityRule } from "@/hooks/usePriorityRuleHook";
import type { PriorityRuleCardProps } from "@/types/admin";

import PriorityRuleUpsertDialog from "./PriorityRuleUpsertDialog";

// One priority rule: its title, target days and description, with buttons to edit and delete it. Deleting is confirmed first.
// CMP
const PriorityRuleCard = ({ priorityRule }: PriorityRuleCardProps) => {
  // VARS
  const { _id: id, title, description, targetDays } = priorityRule;
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const { mutate: deletePriorityRule, isPending: isDeleting } =
    useDeletePriorityRule();

  // FUNCTIONS
  const handleOpenEdit = () => setIsEditOpen(true);
  const handleCloseEdit = () => setIsEditOpen(false);
  const handleOpenDelete = () => setIsDeleteOpen(true);
  const handleCloseDelete = () => setIsDeleteOpen(false);

  // After a failure the dialog stays open, with the reason shown as an error message
  const handleDelete = () => {
    deletePriorityRule(id, { onSuccess: handleCloseDelete });
  };

  // JSX
  return (
    <>
      <SectionCard
        title={title}
        icon={Flag}
        action={
          <StatusBadge
            label={`${targetDays} ${targetDays === 1 ? "day" : "days"}`}
            tone="neutral"
          />
        }
        footer={
          <>
            <AppButton
              variant="destructive"
              leftIcon={<AppIcon icon={Trash2} inheritColor />}
              loading={isDeleting}
              onClick={handleOpenDelete}
            >
              Delete
            </AppButton>
            <AppButton
              variant="outline"
              leftIcon={<AppIcon icon={PencilLine} inheritColor />}
              onClick={handleOpenEdit}
            >
              Edit
            </AppButton>
          </>
        }
      >
        {/* Keeps the line breaks the user typed, and wraps a very long word */}
        <p className="wrap-anywhere whitespace-pre-line text-muted-foreground">
          {description}
        </p>
      </SectionCard>

      {isEditOpen && (
        <PriorityRuleUpsertDialog
          open
          priorityRule={priorityRule}
          onClose={handleCloseEdit}
          onSaved={handleCloseEdit}
        />
      )}

      {/* NOTE: it stays on screen while the request runs */}
      <ConfirmDialog
        open={isDeleteOpen}
        onClose={handleCloseDelete}
        variant="danger"
        icon={Trash2}
        title="Delete this priority rule?"
        description="This cannot be undone."
        message={`${title} will be permanently deleted. A rule used by jobs cannot be deleted.`}
        confirmLabel="Delete rule"
        onConfirm={handleDelete}
        isPending={isDeleting}
      />
    </>
  );
};

export default PriorityRuleCard;

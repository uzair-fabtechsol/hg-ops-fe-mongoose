// IMPORTS
import { Ban, ListOrdered, PencilLine, RotateCcw, Trash2 } from "lucide-react";
import { useState } from "react";

import AppButton from "@/components/common/AppButton";
import AppIcon from "@/components/common/AppIcon";
import ConfirmDialog from "@/components/common/ConfirmDialog";
import SectionCard from "@/components/common/SectionCard";
import StatusBadge from "@/components/common/StatusBadge";
import { SCAFFOLDING_METHOD_STATEMENT_ACTIVITY_OPTIONS } from "@/constants/scaffoldingMethodStatement";
import {
  useDeleteScaffoldingMethodStatement,
  useUpdateScaffoldingMethodStatement,
} from "@/hooks/useScaffoldingMethodStatementHook";
import type { ScaffoldingMethodStatement } from "@/response-types/scaffoldingMethodStatementResponseType";
import type { ScaffoldingMethodStatementCardProps } from "@/types/admin";

// One scaffolding method statement step: its number, title, description and status, with buttons to update, activate or deactivate, and delete it. Making it inactive and deleting it are confirmed first.
// CMP
const ScaffoldingMethodStatementCard = ({
  scaffoldingMethodStatement,
  onUpdate,
  onListChanged,
}: ScaffoldingMethodStatementCardProps) => {
  // VARS
  const {
    _id: id,
    activityType,
    stepOrder,
    title,
    description,
    status,
  } = scaffoldingMethodStatement;
  const isActive = status === "active";
  const activityLabel = SCAFFOLDING_METHOD_STATEMENT_ACTIVITY_OPTIONS.find(
    (option) => option.value === activityType,
  )?.label;
  const [isDeactivateOpen, setIsDeactivateOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const { mutate: update, isPending: isUpdating } =
    useUpdateScaffoldingMethodStatement();
  const { mutate: remove, isPending: isDeleting } =
    useDeleteScaffoldingMethodStatement();

  // FUNCTIONS
  const handleOpenDeactivate = () => setIsDeactivateOpen(true);
  const handleCloseDeactivate = () => setIsDeactivateOpen(false);
  const handleOpenDelete = () => setIsDeleteOpen(true);
  const handleCloseDelete = () => setIsDeleteOpen(false);

  const changeStatus = (nextStatus: ScaffoldingMethodStatement["status"]) => {
    update(
      { scaffoldingMethodStatementId: id, body: { status: nextStatus } },
      // After a failure the dialog stays open, so the user can try again
      {
        onSuccess: () => {
          handleCloseDeactivate();
          onListChanged();
        },
      },
    );
  };

  const handleActivate = () => changeStatus("active");
  const handleDeactivate = () => changeStatus("inactive");

  const handleDelete = () => {
    remove(id, {
      onSuccess: () => {
        handleCloseDelete();
        onListChanged();
      },
    });
  };

  // JSX
  return (
    <>
      <SectionCard
        title={`${stepOrder}. ${title}`}
        icon={ListOrdered}
        action={
          <StatusBadge
            label={isActive ? "Active" : "Inactive"}
            tone={isActive ? "success" : "danger"}
          />
        }
        footer={
          <>
            <AppButton
              variant="destructive"
              leftIcon={<AppIcon icon={Trash2} inheritColor />}
              onClick={handleOpenDelete}
            >
              Delete
            </AppButton>
            {isActive ? (
              <AppButton
                variant="outline"
                leftIcon={<AppIcon icon={Ban} inheritColor />}
                loading={isUpdating}
                onClick={handleOpenDeactivate}
              >
                Make inactive
              </AppButton>
            ) : (
              <AppButton
                variant="outline"
                leftIcon={<AppIcon icon={RotateCcw} inheritColor />}
                loading={isUpdating}
                onClick={handleActivate}
              >
                Make active
              </AppButton>
            )}
            <AppButton
              variant="outline"
              leftIcon={<AppIcon icon={PencilLine} inheritColor />}
              onClick={() => onUpdate(scaffoldingMethodStatement)}
            >
              Update
            </AppButton>
          </>
        }
      >
        <div className="flex flex-col gap-3">
          {activityLabel && (
            <StatusBadge label={activityLabel} tone="neutral" />
          )}
          {/* Keeps the line breaks the user typed, and wraps a very long word */}
          {description && (
            <p className="wrap-anywhere whitespace-pre-line text-muted-foreground">
              {description}
            </p>
          )}
        </div>
      </SectionCard>

      {/* NOTE: both dialogs stay on screen while their request runs */}
      <ConfirmDialog
        open={isDeactivateOpen}
        onClose={handleCloseDeactivate}
        variant="danger"
        title="Make this step inactive?"
        description="You can make it active again later."
        message={`${title} will be marked as inactive.`}
        confirmLabel="Make inactive"
        onConfirm={handleDeactivate}
        isPending={isUpdating}
      />
      <ConfirmDialog
        open={isDeleteOpen}
        onClose={handleCloseDelete}
        variant="danger"
        title="Delete this step?"
        description="This cannot be undone."
        message={`${title} will be deleted for good.`}
        confirmLabel="Delete"
        onConfirm={handleDelete}
        isPending={isDeleting}
      />
    </>
  );
};

export default ScaffoldingMethodStatementCard;

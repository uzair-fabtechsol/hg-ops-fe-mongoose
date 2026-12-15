// IMPORTS
import { Ban, ListOrdered, PencilLine, RotateCcw, Trash2 } from "lucide-react";
import { useState } from "react";

import AppButton from "@/components/common/AppButton";
import AppIcon from "@/components/common/AppIcon";
import ConfirmDialog from "@/components/common/ConfirmDialog";
import SectionCard from "@/components/common/SectionCard";
import StatusBadge from "@/components/common/StatusBadge";
import {
  useDeleteRoofingMethodStatement,
  useUpdateRoofingMethodStatement,
} from "@/hooks/useRoofingMethodStatementHook";
import type { RoofingMethodStatement } from "@/response-types/roofingMethodStatementResponseType";
import type { RoofingMethodStatementCardProps } from "@/types/admin";

// One roofing method statement step: its number, title, description and status, with buttons to update, activate or deactivate, and delete it. Making it inactive and deleting it are confirmed first.
// CMP
const RoofingMethodStatementCard = ({
  roofingMethodStatement,
  onUpdate,
  onListChanged,
}: RoofingMethodStatementCardProps) => {
  // VARS
  const {
    _id: id,
    stepOrder,
    title,
    description,
    status,
  } = roofingMethodStatement;
  const isActive = status === "active";
  const [isDeactivateOpen, setIsDeactivateOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const { mutate: update, isPending: isUpdating } =
    useUpdateRoofingMethodStatement();
  const { mutate: remove, isPending: isDeleting } =
    useDeleteRoofingMethodStatement();

  // FUNCTIONS
  const handleOpenDeactivate = () => setIsDeactivateOpen(true);
  const handleCloseDeactivate = () => setIsDeactivateOpen(false);
  const handleOpenDelete = () => setIsDeleteOpen(true);
  const handleCloseDelete = () => setIsDeleteOpen(false);

  const changeStatus = (nextStatus: RoofingMethodStatement["status"]) => {
    update(
      { roofingMethodStatementId: id, body: { status: nextStatus } },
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
              onClick={() => onUpdate(roofingMethodStatement)}
            >
              Update
            </AppButton>
          </>
        }
      >
        <div className="flex flex-col gap-3">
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

export default RoofingMethodStatementCard;

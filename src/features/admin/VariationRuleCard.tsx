// IMPORTS
import { Ban, Layers, PencilLine, RotateCcw, Trash2 } from "lucide-react";
import { useState } from "react";

import AppButton from "@/components/common/AppButton";
import AppIcon from "@/components/common/AppIcon";
import ConfirmDialog from "@/components/common/ConfirmDialog";
import SectionCard from "@/components/common/SectionCard";
import StatusBadge from "@/components/common/StatusBadge";
import {
  useDeleteVariationRule,
  useUpdateVariationRuleStatus,
} from "@/hooks/useVariationRuleHook";
import type { VariationRule } from "@/response-types/variationRuleResponseType";
import type { VariationRuleCardProps } from "@/types/admin";

// One variation rule: its title, status and description, with buttons to delete it, update it and switch it between active and inactive. Deleting and making it inactive are confirmed first.
// CMP
const VariationRuleCard = ({
  variationRule,
  onUpdate,
  onStatusChanged,
}: VariationRuleCardProps) => {
  // VARS
  const { _id: id, title, description, status } = variationRule;
  const isActive = status === "active";
  const [isDeactivateOpen, setIsDeactivateOpen] = useState(false);
  const { mutate: updateStatus, isPending: isUpdatingStatus } =
    useUpdateVariationRuleStatus();
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const { mutate: deleteVariationRule, isPending: isDeleting } =
    useDeleteVariationRule();

  // FUNCTIONS
  const handleOpenDeactivate = () => setIsDeactivateOpen(true);
  const handleCloseDeactivate = () => setIsDeactivateOpen(false);

  const handleOpenDelete = () => setIsDeleteOpen(true);
  const handleCloseDelete = () => setIsDeleteOpen(false);

  // After a failure the dialog stays open, with the reason shown as an error message
  const handleDelete = () => {
    deleteVariationRule(id, { onSuccess: handleCloseDelete });
  };

  const changeStatus = (nextStatus: VariationRule["status"]) => {
    updateStatus(
      { variationRuleId: id, body: { status: nextStatus } },
      // After a failure the dialog stays open, so the user can try again
      {
        onSuccess: () => {
          handleCloseDeactivate();
          onStatusChanged();
        },
      },
    );
  };

  const handleActivate = () => changeStatus("active");
  const handleDeactivate = () => changeStatus("inactive");

  // JSX
  return (
    <>
      <SectionCard
        title={title}
        icon={Layers}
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
              loading={isDeleting}
              onClick={handleOpenDelete}
            >
              Delete
            </AppButton>
            {isActive ? (
              <AppButton
                variant="destructive"
                leftIcon={<AppIcon icon={Ban} inheritColor />}
                loading={isUpdatingStatus}
                onClick={handleOpenDeactivate}
              >
                Make inactive
              </AppButton>
            ) : (
              <AppButton
                variant="outline"
                leftIcon={<AppIcon icon={RotateCcw} inheritColor />}
                loading={isUpdatingStatus}
                onClick={handleActivate}
              >
                Make active
              </AppButton>
            )}
            <AppButton
              variant="outline"
              leftIcon={<AppIcon icon={PencilLine} inheritColor />}
              onClick={() => onUpdate(variationRule)}
            >
              Update
            </AppButton>
          </>
        }
      >
        {/* Keeps the line breaks the user typed, and wraps a very long word */}
        <p className="wrap-anywhere whitespace-pre-line text-muted-foreground">
          {description}
        </p>
      </SectionCard>

      {/* NOTE: it stays on screen while the request runs */}
      <ConfirmDialog
        open={isDeactivateOpen}
        onClose={handleCloseDeactivate}
        variant="danger"
        title="Make this rule inactive?"
        description="You can make it active again later."
        message={`${title} will be marked as inactive.`}
        confirmLabel="Make inactive"
        onConfirm={handleDeactivate}
        isPending={isUpdatingStatus}
      />

      <ConfirmDialog
        open={isDeleteOpen}
        onClose={handleCloseDelete}
        variant="danger"
        icon={Trash2}
        title="Delete this variation rule?"
        description="This cannot be undone."
        message={`${title} will be permanently deleted.`}
        confirmLabel="Delete rule"
        onConfirm={handleDelete}
        isPending={isDeleting}
      />
    </>
  );
};

export default VariationRuleCard;

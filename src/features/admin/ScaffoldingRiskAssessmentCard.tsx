// IMPORTS
import { Ban, HardHat, PencilLine, RotateCcw, Trash2 } from "lucide-react";
import { useState } from "react";

import AppButton from "@/components/common/AppButton";
import AppIcon from "@/components/common/AppIcon";
import ConfirmDialog from "@/components/common/ConfirmDialog";
import SectionCard from "@/components/common/SectionCard";
import StatusBadge from "@/components/common/StatusBadge";
import { SCAFFOLDING_RISK_ASSESSMENT_ACTIVITY_OPTIONS } from "@/constants/scaffoldingRiskAssessment";
import {
  useDeleteScaffoldingRiskAssessment,
  useUpdateScaffoldingRiskAssessment,
} from "@/hooks/useScaffoldingRiskAssessmentHook";
import type { ScaffoldingRiskAssessment } from "@/response-types/scaffoldingRiskAssessmentResponseType";
import type { ScaffoldingRiskAssessmentCardProps } from "@/types/admin";

// One scaffolding risk assessment: the hazard, the question, its flags and status, with buttons to update, activate or deactivate, and delete it. Making it inactive and deleting it are confirmed first.
// CMP
const ScaffoldingRiskAssessmentCard = ({
  scaffoldingRiskAssessment,
  onUpdate,
  onListChanged,
}: ScaffoldingRiskAssessmentCardProps) => {
  // VARS
  const {
    _id: id,
    activityTypes,
    hazardTitle,
    questionText,
    helpText,
    isCritical,
    isPhotoRequired,
    status,
  } = scaffoldingRiskAssessment;
  const isActive = status === "active";
  const activityLabels = SCAFFOLDING_RISK_ASSESSMENT_ACTIVITY_OPTIONS.filter(
    ({ value }) => activityTypes.includes(value),
  ).map(({ label }) => label);
  const [isDeactivateOpen, setIsDeactivateOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const { mutate: update, isPending: isUpdating } =
    useUpdateScaffoldingRiskAssessment();
  const { mutate: remove, isPending: isDeleting } =
    useDeleteScaffoldingRiskAssessment();

  // FUNCTIONS
  const handleOpenDeactivate = () => setIsDeactivateOpen(true);
  const handleCloseDeactivate = () => setIsDeactivateOpen(false);
  const handleOpenDelete = () => setIsDeleteOpen(true);
  const handleCloseDelete = () => setIsDeleteOpen(false);

  const changeStatus = (nextStatus: ScaffoldingRiskAssessment["status"]) => {
    update(
      { scaffoldingRiskAssessmentId: id, body: { status: nextStatus } },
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
        title={hazardTitle}
        icon={HardHat}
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
              onClick={() => onUpdate(scaffoldingRiskAssessment)}
            >
              Update
            </AppButton>
          </>
        }
      >
        <div className="flex flex-col gap-3">
          {/* Keeps the line breaks the user typed, and wraps a very long word */}
          <p className="wrap-anywhere whitespace-pre-line font-medium">
            {questionText}
          </p>
          {helpText && (
            <p className="wrap-anywhere whitespace-pre-line text-muted-foreground">
              {helpText}
            </p>
          )}
          <div className="flex flex-wrap gap-2">
            {activityLabels.map((label) => (
              <StatusBadge key={label} label={label} tone="neutral" />
            ))}
            {isCritical && <StatusBadge label="Critical" tone="danger" />}
            {isPhotoRequired && <StatusBadge label="Photo" tone="neutral" />}
          </div>
        </div>
      </SectionCard>

      {/* NOTE: both dialogs stay on screen while their request runs */}
      <ConfirmDialog
        open={isDeactivateOpen}
        onClose={handleCloseDeactivate}
        variant="danger"
        title="Make this risk assessment inactive?"
        description="You can make it active again later."
        message={`${hazardTitle} will be marked as inactive.`}
        confirmLabel="Make inactive"
        onConfirm={handleDeactivate}
        isPending={isUpdating}
      />
      <ConfirmDialog
        open={isDeleteOpen}
        onClose={handleCloseDelete}
        variant="danger"
        title="Delete this risk assessment?"
        description="This cannot be undone."
        message={`${hazardTitle} will be deleted for good.`}
        confirmLabel="Delete"
        onConfirm={handleDelete}
        isPending={isDeleting}
      />
    </>
  );
};

export default ScaffoldingRiskAssessmentCard;

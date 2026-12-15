// IMPORTS
import { zodResolver } from "@hookform/resolvers/zod";
import { HardHat } from "lucide-react";
import { useForm } from "react-hook-form";

import AppButton from "@/components/common/AppButton";
import AppDialog from "@/components/common/AppDialog";
import FormCheckboxField from "@/components/common/FormCheckboxField";
import FormInputField from "@/components/common/FormInputField";
import FormSelectField from "@/components/common/FormSelectField";
import FormTextareaField from "@/components/common/FormTextareaField";
import {
  ROOFING_RISK_ASSESSMENT_FORM_DEFAULT_VALUES,
  ROOFING_RISK_ASSESSMENT_SCHEMA,
  ROOFING_RISK_ASSESSMENT_STATUS_OPTIONS,
} from "@/constants/roofingRiskAssessment";
import {
  useCreateRoofingRiskAssessment,
  useUpdateRoofingRiskAssessment,
} from "@/hooks/useRoofingRiskAssessmentHook";
import type {
  RoofingRiskAssessmentUpsertDialogProps,
  RoofingRiskAssessmentValues,
} from "@/types/admin";

// Form to create or update a roofing risk assessment
// CMP
const RoofingRiskAssessmentUpsertDialog = ({
  open,
  onClose,
  onSaved,
  roofingRiskAssessment,
}: RoofingRiskAssessmentUpsertDialogProps) => {
  // VARS
  const isEditing = roofingRiskAssessment !== null;
  const defaultValues: RoofingRiskAssessmentValues = roofingRiskAssessment
    ? {
        hazardTitle: roofingRiskAssessment.hazardTitle,
        questionText: roofingRiskAssessment.questionText,
        helpText: roofingRiskAssessment.helpText ?? "",
        isCritical: roofingRiskAssessment.isCritical,
        isPhotoRequired: roofingRiskAssessment.isPhotoRequired,
        status: roofingRiskAssessment.status,
      }
    : ROOFING_RISK_ASSESSMENT_FORM_DEFAULT_VALUES;
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<RoofingRiskAssessmentValues>({
    resolver: zodResolver(ROOFING_RISK_ASSESSMENT_SCHEMA),
    defaultValues,
  });
  const { mutate: create, isPending: isCreating } =
    useCreateRoofingRiskAssessment();
  const { mutate: update, isPending: isUpdating } =
    useUpdateRoofingRiskAssessment();
  const isSaving = isCreating || isUpdating;

  // FUNCTIONS
  const handleValidSubmit = ({
    helpText,
    ...values
  }: RoofingRiskAssessmentValues) => {
    if (roofingRiskAssessment) {
      // NOTE: null clears the help text on the server
      update(
        {
          roofingRiskAssessmentId: roofingRiskAssessment._id,
          body: { ...values, helpText: helpText || null },
        },
        { onSuccess: onSaved },
      );
      return;
    }

    // NOTE: the API rejects an empty help text, so it is left out when empty
    create(
      { ...values, ...(helpText && { helpText }) },
      { onSuccess: onSaved },
    );
  };

  // JSX
  return (
    <AppDialog
      open={open}
      onClose={onClose}
      icon={HardHat}
      title={isEditing ? "Update risk assessment" : "Add risk assessment"}
      description={
        isEditing
          ? "Change the details of this check."
          : "Create a check for the roofing RAMS."
      }
      isLocked={isSaving}
      onSubmit={handleSubmit(handleValidSubmit)}
      footer={
        <AppButton type="submit" loading={isSaving}>
          {isEditing ? "Save changes" : "Add risk assessment"}
        </AppButton>
      }
    >
      <FormInputField
        control={control}
        name="hazardTitle"
        label="Hazard title"
        placeholder="e.g. Working at height"
        error={errors.hazardTitle?.message}
      />

      <FormTextareaField
        control={control}
        name="questionText"
        label="Question"
        placeholder="e.g. Is edge protection in place?"
        rows={3}
        error={errors.questionText?.message}
      />

      <FormInputField
        control={control}
        name="helpText"
        label="Help text (optional)"
        placeholder="e.g. Guardrails must be complete on the working pitch."
        error={errors.helpText?.message}
      />

      <FormCheckboxField
        control={control}
        name="isCritical"
        label="Critical check"
        hint="A No answer is a critical failure."
        error={errors.isCritical?.message}
      />

      <FormCheckboxField
        control={control}
        name="isPhotoRequired"
        label="Photo required"
        hint="The check asks for a photo."
        error={errors.isPhotoRequired?.message}
      />

      <FormSelectField
        control={control}
        name="status"
        label="Status"
        options={ROOFING_RISK_ASSESSMENT_STATUS_OPTIONS}
        error={errors.status?.message}
      />
    </AppDialog>
  );
};

export default RoofingRiskAssessmentUpsertDialog;

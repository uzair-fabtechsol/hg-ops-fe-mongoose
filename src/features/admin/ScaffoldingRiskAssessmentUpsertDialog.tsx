// IMPORTS
import { zodResolver } from "@hookform/resolvers/zod";
import { HardHat } from "lucide-react";
import { useForm } from "react-hook-form";

import AppButton from "@/components/common/AppButton";
import AppDialog from "@/components/common/AppDialog";
import FormCheckboxGroupField from "@/components/common/FormCheckboxGroupField";
import FormCheckboxField from "@/components/common/FormCheckboxField";
import FormInputField from "@/components/common/FormInputField";
import FormSelectField from "@/components/common/FormSelectField";
import FormTextareaField from "@/components/common/FormTextareaField";
import {
  SCAFFOLDING_RISK_ASSESSMENT_ACTIVITY_OPTIONS,
  SCAFFOLDING_RISK_ASSESSMENT_FORM_DEFAULT_VALUES,
  SCAFFOLDING_RISK_ASSESSMENT_SCHEMA,
  SCAFFOLDING_RISK_ASSESSMENT_STATUS_OPTIONS,
} from "@/constants/scaffoldingRiskAssessment";
import {
  useCreateScaffoldingRiskAssessment,
  useUpdateScaffoldingRiskAssessment,
} from "@/hooks/useScaffoldingRiskAssessmentHook";
import type {
  ScaffoldingRiskAssessmentUpsertDialogProps,
  ScaffoldingRiskAssessmentValues,
} from "@/types/admin";

// Form to create or update a scaffolding risk assessment
// CMP
const ScaffoldingRiskAssessmentUpsertDialog = ({
  open,
  onClose,
  onSaved,
  scaffoldingRiskAssessment,
}: ScaffoldingRiskAssessmentUpsertDialogProps) => {
  // VARS
  const isEditing = scaffoldingRiskAssessment !== null;
  const defaultValues: ScaffoldingRiskAssessmentValues =
    scaffoldingRiskAssessment
      ? {
          activityTypes: scaffoldingRiskAssessment.activityTypes,
          hazardTitle: scaffoldingRiskAssessment.hazardTitle,
          questionText: scaffoldingRiskAssessment.questionText,
          helpText: scaffoldingRiskAssessment.helpText ?? "",
          isCritical: scaffoldingRiskAssessment.isCritical,
          isPhotoRequired: scaffoldingRiskAssessment.isPhotoRequired,
          status: scaffoldingRiskAssessment.status,
        }
      : SCAFFOLDING_RISK_ASSESSMENT_FORM_DEFAULT_VALUES;
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<ScaffoldingRiskAssessmentValues>({
    resolver: zodResolver(SCAFFOLDING_RISK_ASSESSMENT_SCHEMA),
    defaultValues,
  });
  const { mutate: create, isPending: isCreating } =
    useCreateScaffoldingRiskAssessment();
  const { mutate: update, isPending: isUpdating } =
    useUpdateScaffoldingRiskAssessment();
  const isSaving = isCreating || isUpdating;

  // FUNCTIONS
  const handleValidSubmit = ({
    helpText,
    ...values
  }: ScaffoldingRiskAssessmentValues) => {
    if (scaffoldingRiskAssessment) {
      // NOTE: null clears the help text on the server
      update(
        {
          scaffoldingRiskAssessmentId: scaffoldingRiskAssessment._id,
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
          : "Create a check for the scaffolding RAMS."
      }
      isLocked={isSaving}
      onSubmit={handleSubmit(handleValidSubmit)}
      footer={
        <AppButton type="submit" loading={isSaving}>
          {isEditing ? "Save changes" : "Add risk assessment"}
        </AppButton>
      }
    >
      <FormCheckboxGroupField
        control={control}
        name="activityTypes"
        label="Activities"
        hint="The activities this check applies to."
        options={SCAFFOLDING_RISK_ASSESSMENT_ACTIVITY_OPTIONS}
        error={errors.activityTypes?.message}
      />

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
        options={SCAFFOLDING_RISK_ASSESSMENT_STATUS_OPTIONS}
        error={errors.status?.message}
      />
    </AppDialog>
  );
};

export default ScaffoldingRiskAssessmentUpsertDialog;

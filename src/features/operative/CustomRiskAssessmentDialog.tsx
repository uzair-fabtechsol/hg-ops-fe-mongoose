// IMPORTS
import { zodResolver } from "@hookform/resolvers/zod";
import { ShieldPlus } from "lucide-react";
import { useForm } from "react-hook-form";

import AppButton from "@/components/common/AppButton";
import AppDialog from "@/components/common/AppDialog";
import FormCheckboxField from "@/components/common/FormCheckboxField";
import FormInputField from "@/components/common/FormInputField";
import FormTextareaField from "@/components/common/FormTextareaField";
import {
  CUSTOM_RISK_ASSESSMENT_DEFAULTS,
  CUSTOM_RISK_ASSESSMENT_SCHEMA,
} from "@/constants/operativeJob";
import type {
  CustomRiskAssessmentDialogProps,
  CustomRiskAssessmentValues,
} from "@/types/operative";

// Adds a risk assessment question to this visit only, or changes one when initialValues is given. A new question starts unanswered.
// CMP
const CustomRiskAssessmentDialog = ({
  open,
  initialValues,
  onClose,
  onSubmit,
  isPending,
}: CustomRiskAssessmentDialogProps) => {
  // VARS
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CustomRiskAssessmentValues>({
    resolver: zodResolver(CUSTOM_RISK_ASSESSMENT_SCHEMA),
    values: initialValues ?? CUSTOM_RISK_ASSESSMENT_DEFAULTS,
  });

  const isEdit = initialValues !== undefined;

  // FUNCTIONS
  const handleClose = () => {
    reset();
    onClose();
  };

  // JSX
  return (
    <AppDialog
      open={open}
      onClose={handleClose}
      icon={ShieldPlus}
      title={isEdit ? "Edit risk assessment" : "Add risk assessment"}
      description="This question belongs to this visit only."
      onSubmit={handleSubmit(onSubmit)}
      footer={
        <AppButton type="submit" disabled={isPending}>
          {isEdit ? "Save changes" : "Add risk assessment"}
        </AppButton>
      }
    >
      <FormInputField
        control={control}
        name="hazardTitle"
        label="Hazard title *"
        error={errors.hazardTitle?.message}
      />
      <FormTextareaField
        control={control}
        name="questionText"
        label="Question *"
        error={errors.questionText?.message}
      />
      <FormTextareaField
        control={control}
        name="helpText"
        label="Help text"
        hint="Optional"
        error={errors.helpText?.message}
      />
      <FormCheckboxField
        control={control}
        name="isCritical"
        label="Critical question"
        hint="A No answer is a critical failure"
      />
      <FormCheckboxField
        control={control}
        name="isPhotoRequired"
        label="Photo required"
        hint="The answer needs at least one photo"
      />
    </AppDialog>
  );
};

export default CustomRiskAssessmentDialog;

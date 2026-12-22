// IMPORTS
import { zodResolver } from "@hookform/resolvers/zod";
import { ShieldPlus } from "lucide-react";
import { useForm } from "react-hook-form";

import AppButton from "@/components/common/AppButton";
import AppDialog from "@/components/common/AppDialog";
import FormCheckboxField from "@/components/common/FormCheckboxField";
import FormInputField from "@/components/common/FormInputField";
import FormTextareaField from "@/components/common/FormTextareaField";
import { CUSTOM_RISK_ASSESSMENT_SCHEMA } from "@/constants/operativeJob";
import type {
  AddRiskAssessmentDialogProps,
  CustomRiskAssessmentValues,
} from "@/types/operative";

// Adds a risk assessment question to this visit only. The question starts unanswered.
// CMP
const AddRiskAssessmentDialog = ({
  open,
  onClose,
  onSubmit,
  isPending,
}: AddRiskAssessmentDialogProps) => {
  // VARS
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CustomRiskAssessmentValues>({
    resolver: zodResolver(CUSTOM_RISK_ASSESSMENT_SCHEMA),
    defaultValues: {
      hazardTitle: "",
      questionText: "",
      helpText: "",
      isCritical: false,
      isPhotoRequired: false,
    },
  });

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
      title="Add risk assessment"
      description="This question is added to this visit only."
      onSubmit={handleSubmit(onSubmit)}
      footer={
        <AppButton type="submit" disabled={isPending}>
          Add risk assessment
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

export default AddRiskAssessmentDialog;

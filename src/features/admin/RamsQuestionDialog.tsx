// IMPORTS
import { zodResolver } from "@hookform/resolvers/zod";
import { ClipboardCheck } from "lucide-react";
import { useForm } from "react-hook-form";

import AppDialog from "@/components/common/AppDialog";
import FormInputField from "@/components/common/FormInputField";
import FormSelectField from "@/components/common/FormSelectField";
import FormTextareaField from "@/components/common/FormTextareaField";
import { Button } from "@/components/ui/button";
import {
  NO_PHOTO,
  RAMS_PHOTO_OPTIONS,
  RAMS_QUESTION_SCHEMA,
  RAMS_SEVERITY_OPTIONS,
} from "@/constants/rams";
import type { RamsQuestionValues } from "@/types/admin";

// TYPES
type RamsQuestionDialogProps = {
  open: boolean;
  onClose: () => void;
  onSubmit: (values: RamsQuestionValues) => void;
};

// CONSTANTS
const DEFAULT_VALUES: RamsQuestionValues = {
  text: "",
  helpText: "",
  severity: "standard",
  photo: NO_PHOTO,
};

// Form to add a RAMS question
// CMP CMP CMP
const RamsQuestionDialog = ({
  open,
  onClose,
  onSubmit,
}: RamsQuestionDialogProps) => {
  // VARS
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<RamsQuestionValues>({
    resolver: zodResolver(RAMS_QUESTION_SCHEMA),
    defaultValues: DEFAULT_VALUES,
  });

  // FUNCTIONS
  const handleClose = () => {
    reset(DEFAULT_VALUES);
    onClose();
  };

  const handleValidSubmit = (values: RamsQuestionValues) => {
    onSubmit(values);
    handleClose();
  };

  // JSX JSX JSX
  return (
    <AppDialog
      open={open}
      onClose={handleClose}
      icon={ClipboardCheck}
      title="Add question"
      onSubmit={handleSubmit(handleValidSubmit)}
      footer={<Button type="submit">Save</Button>}
    >
      <FormTextareaField
        control={control}
        name="text"
        label="Question text *"
        placeholder="e.g. Is edge protection in place?"
        error={errors.text?.message}
      />

      <FormInputField
        control={control}
        name="helpText"
        label="Help text shown under the question"
        placeholder="e.g. Guardrails complete on the working pitch."
        error={errors.helpText?.message}
      />

      <FormSelectField
        control={control}
        name="severity"
        label="If answered No"
        options={RAMS_SEVERITY_OPTIONS}
        error={errors.severity?.message}
      />

      <FormSelectField
        control={control}
        name="photo"
        label="Photo asked"
        options={RAMS_PHOTO_OPTIONS}
        error={errors.photo?.message}
      />
    </AppDialog>
  );
};

export default RamsQuestionDialog;

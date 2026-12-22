// IMPORTS
import { zodResolver } from "@hookform/resolvers/zod";
import { ListPlus } from "lucide-react";
import { useForm } from "react-hook-form";

import AppButton from "@/components/common/AppButton";
import AppDialog from "@/components/common/AppDialog";
import FormInputField from "@/components/common/FormInputField";
import FormTextareaField from "@/components/common/FormTextareaField";
import {
  CUSTOM_METHOD_STATEMENT_DEFAULTS,
  CUSTOM_METHOD_STATEMENT_SCHEMA,
} from "@/constants/operativeJob";
import type {
  CustomMethodStatementDialogProps,
  CustomMethodStatementValues,
} from "@/types/operative";

// Adds a method statement step to this visit only, after the last step, or changes one when initialValues is given
// CMP
const CustomMethodStatementDialog = ({
  open,
  initialValues,
  onClose,
  onSubmit,
  isPending,
}: CustomMethodStatementDialogProps) => {
  // VARS
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CustomMethodStatementValues>({
    resolver: zodResolver(CUSTOM_METHOD_STATEMENT_SCHEMA),
    values: initialValues ?? CUSTOM_METHOD_STATEMENT_DEFAULTS,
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
      icon={ListPlus}
      title={isEdit ? "Edit method statement" : "Add method statement"}
      description="This step belongs to this visit only."
      onSubmit={handleSubmit(onSubmit)}
      footer={
        <AppButton type="submit" disabled={isPending}>
          {isEdit ? "Save changes" : "Add method statement"}
        </AppButton>
      }
    >
      <FormInputField
        control={control}
        name="title"
        label="Title *"
        error={errors.title?.message}
      />
      <FormTextareaField
        control={control}
        name="description"
        label="Description"
        hint="Optional"
        error={errors.description?.message}
      />
    </AppDialog>
  );
};

export default CustomMethodStatementDialog;

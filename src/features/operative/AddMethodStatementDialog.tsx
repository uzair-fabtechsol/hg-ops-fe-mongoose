// IMPORTS
import { zodResolver } from "@hookform/resolvers/zod";
import { ListPlus } from "lucide-react";
import { useForm } from "react-hook-form";

import AppButton from "@/components/common/AppButton";
import AppDialog from "@/components/common/AppDialog";
import FormInputField from "@/components/common/FormInputField";
import FormTextareaField from "@/components/common/FormTextareaField";
import { CUSTOM_METHOD_STATEMENT_SCHEMA } from "@/constants/operativeJob";
import type {
  AddMethodStatementDialogProps,
  CustomMethodStatementValues,
} from "@/types/operative";

// Adds a method statement step to this visit only, after the last step
// CMP
const AddMethodStatementDialog = ({
  open,
  onClose,
  onSubmit,
  isPending,
}: AddMethodStatementDialogProps) => {
  // VARS
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CustomMethodStatementValues>({
    resolver: zodResolver(CUSTOM_METHOD_STATEMENT_SCHEMA),
    defaultValues: { title: "", description: "" },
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
      icon={ListPlus}
      title="Add method statement"
      description="This step is added to this visit only."
      onSubmit={handleSubmit(onSubmit)}
      footer={
        <AppButton type="submit" disabled={isPending}>
          Add method statement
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

export default AddMethodStatementDialog;

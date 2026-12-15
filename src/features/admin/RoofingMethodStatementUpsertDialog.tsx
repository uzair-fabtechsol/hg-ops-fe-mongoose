// IMPORTS
import { zodResolver } from "@hookform/resolvers/zod";
import { ListOrdered } from "lucide-react";
import { useForm } from "react-hook-form";

import AppButton from "@/components/common/AppButton";
import AppDialog from "@/components/common/AppDialog";
import FormInputField from "@/components/common/FormInputField";
import FormSelectField from "@/components/common/FormSelectField";
import FormTextareaField from "@/components/common/FormTextareaField";
import {
  ROOFING_METHOD_STATEMENT_FORM_DEFAULT_VALUES,
  ROOFING_METHOD_STATEMENT_SCHEMA,
  ROOFING_METHOD_STATEMENT_STATUS_OPTIONS,
} from "@/constants/roofingMethodStatement";
import {
  useCreateRoofingMethodStatement,
  useUpdateRoofingMethodStatement,
} from "@/hooks/useRoofingMethodStatementHook";
import type {
  RoofingMethodStatementFormBody,
  RoofingMethodStatementUpsertDialogProps,
  RoofingMethodStatementValues,
} from "@/types/admin";

// Form to create or update a roofing method statement step
// CMP
const RoofingMethodStatementUpsertDialog = ({
  open,
  onClose,
  onSaved,
  roofingMethodStatement,
}: RoofingMethodStatementUpsertDialogProps) => {
  // VARS
  const isEditing = roofingMethodStatement !== null;
  const defaultValues: RoofingMethodStatementValues = roofingMethodStatement
    ? {
        stepOrder: String(roofingMethodStatement.stepOrder),
        title: roofingMethodStatement.title,
        description: roofingMethodStatement.description ?? "",
        status: roofingMethodStatement.status,
      }
    : ROOFING_METHOD_STATEMENT_FORM_DEFAULT_VALUES;
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<
    RoofingMethodStatementValues,
    unknown,
    RoofingMethodStatementFormBody
  >({
    resolver: zodResolver(ROOFING_METHOD_STATEMENT_SCHEMA),
    defaultValues,
  });
  const { mutate: create, isPending: isCreating } =
    useCreateRoofingMethodStatement();
  const { mutate: update, isPending: isUpdating } =
    useUpdateRoofingMethodStatement();
  const isSaving = isCreating || isUpdating;

  // FUNCTIONS
  const handleValidSubmit = ({
    description,
    ...values
  }: RoofingMethodStatementFormBody) => {
    if (roofingMethodStatement) {
      // NOTE: null clears the description on the server
      update(
        {
          roofingMethodStatementId: roofingMethodStatement._id,
          body: { ...values, description: description || null },
        },
        { onSuccess: onSaved },
      );
      return;
    }

    // NOTE: the API rejects an empty description, so it is left out when empty
    create(
      { ...values, ...(description && { description }) },
      { onSuccess: onSaved },
    );
  };

  // JSX
  return (
    <AppDialog
      open={open}
      onClose={onClose}
      icon={ListOrdered}
      title={isEditing ? "Update step" : "Add step"}
      description={
        isEditing
          ? "Change the details of this step."
          : "Create a step for the roofing method statement."
      }
      isLocked={isSaving}
      onSubmit={handleSubmit(handleValidSubmit)}
      footer={
        <AppButton type="submit" loading={isSaving}>
          {isEditing ? "Save changes" : "Add step"}
        </AppButton>
      }
    >
      <FormInputField
        control={control}
        name="stepOrder"
        label="Step number"
        inputMode="numeric"
        placeholder="e.g. 1"
        error={errors.stepOrder?.message}
      />

      <FormInputField
        control={control}
        name="title"
        label="Title"
        placeholder="e.g. Secure the work area"
        error={errors.title?.message}
      />

      <FormTextareaField
        control={control}
        name="description"
        label="Description (optional)"
        rows={4}
        error={errors.description?.message}
      />

      <FormSelectField
        control={control}
        name="status"
        label="Status"
        options={ROOFING_METHOD_STATEMENT_STATUS_OPTIONS}
        error={errors.status?.message}
      />
    </AppDialog>
  );
};

export default RoofingMethodStatementUpsertDialog;
